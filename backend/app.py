"""
Tank Identifier AI - Backend API

FastAPI backend for tank identification service.
"""

import os
import sys
import logging
from datetime import datetime
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import uvicorn

# Configure logging first
os.makedirs("logs", exist_ok=True)
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler("logs/predictions.log"),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

# Add ml_model directory to path for imports
project_root = Path(__file__).parent.parent
ml_model_path = project_root / "ml_model"

# Add to Python path
if str(ml_model_path) not in sys.path:
    sys.path.insert(0, str(ml_model_path))

# Import HierarchicalTankPredictor
# Using importlib for dynamic import to avoid IDE warnings
try:
    import importlib.util
    spec = importlib.util.spec_from_file_location("predict", ml_model_path / "predict.py")
    if spec is None or spec.loader is None:
        raise ImportError(f"Could not load spec from {ml_model_path / 'predict.py'}")
    predict_module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(predict_module)
    HierarchicalTankPredictor = predict_module.HierarchicalTankPredictor  # type: ignore
    logger.info(f"Successfully imported HierarchicalTankPredictor from {ml_model_path / 'predict.py'}")
except Exception as e:
    # Fallback to regular import
    try:
        from predict import HierarchicalTankPredictor  # type: ignore
        logger.info(f"Successfully imported HierarchicalTankPredictor (fallback method)")
    except ImportError as import_err:
        logger.error(f"Failed to import HierarchicalTankPredictor: {import_err}")
        logger.error(f"Original error: {e}")
        logger.error(f"Python path: {sys.path}")
        logger.error(f"ML model path: {ml_model_path}")
        logger.error(f"ML model path exists: {ml_model_path.exists()}")
        logger.error(f"predict.py exists: {(ml_model_path / 'predict.py').exists()}")
        raise

# Initialize FastAPI app
app = FastAPI(
    title="Tank Identifier AI API",
    description="Ієрархічна класифікація танків: основні типи та модифікації",
    version="2.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize predictor
predictor = None

@app.on_event("startup")
async def startup_event():
    """Initialize the hierarchical model on startup"""
    global predictor
    try:
        ml_model_dir = Path(__file__).parent.parent / "ml_model"
        model_dir = ml_model_dir / "model"
        
        level1_model_path = str(model_dir / "level1_main_tanks.pth")
        level1_class_indices_path = str(model_dir / "level1_class_indices.json")
        level2_model_dir = str(model_dir / "level2")
        
        logger.info(f"Loading hierarchical models...")
        logger.info(f"Level 1 model: {level1_model_path}")
        logger.info(f"Level 2 models: {level2_model_dir}")
        
        level1_efficientnet_model_path = str(model_dir / "level1_main_tanks_efficientnet.pth")
        level2_efficientnet_model_dir = str(model_dir / "level2_efficientnet")
        
        logger.info(f"Level 1 EfficientNet model: {level1_efficientnet_model_path}")
        logger.info(f"Level 2 EfficientNet models: {level2_efficientnet_model_dir}")
        
        predictor = HierarchicalTankPredictor(
            level1_model_path=level1_model_path,
            level1_efficientnet_model_path=level1_efficientnet_model_path,
            level1_class_indices_path=level1_class_indices_path,
            level2_model_dir=level2_model_dir,
            level2_efficientnet_model_dir=level2_efficientnet_model_dir
        )
        logger.info("✓ Hierarchical models loaded successfully!")
    except Exception as e:
        logger.error(f"Failed to load models: {e}")
        import traceback
        logger.error(traceback.format_exc())
        raise


@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "Tank Identifier AI API - Hierarchical Classification",
        "version": "2.0.0",
        "endpoints": {
            "/health": "Health check",
            "/predict": "POST - Upload image for hierarchical tank classification"
        }
    }


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    if predictor is None:
        return JSONResponse(
            status_code=503,
            content={
                "status": "error",
                "message": "Models not loaded",
                "timestamp": datetime.now().isoformat()
            }
        )
    
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "model_loaded": True,
        "level1_classes": list(predictor.level1_class_indices.keys()) if predictor.level1_class_indices else [],
        "level2_models": list(predictor.level2_models.keys()) if predictor.level2_models else []
    }


@app.post("/predict")
async def predict_tank(file: UploadFile = File(...)):
    """
    Predict tank type from uploaded image.
    
    Args:
        file: Image file (JPEG, PNG, etc.)
        
    Returns:
        JSON response with prediction results
    """
    if predictor is None:
        raise HTTPException(status_code=503, detail="Model not loaded")
    
    # Validate file type
    if not file.content_type or not file.content_type.startswith('image/'):
        raise HTTPException(status_code=400, detail="File must be an image")
    
    # Save uploaded file temporarily
    temp_dir = Path("temp_uploads")
    temp_dir.mkdir(exist_ok=True)
    
    temp_file_path = temp_dir / f"{datetime.now().timestamp()}_{file.filename}"
    
    try:
        # Save file
        with open(temp_file_path, "wb") as buffer:
            content = await file.read()
            buffer.write(content)
        
        logger.info(f"Received image: {file.filename} ({len(content)} bytes)")
        
        # Make hierarchical prediction (returns results from both models)
        results = predictor.predict_tank(str(temp_file_path))
        
        # Log predictions
        if results.get('resnet50'):
            resnet = results['resnet50']
            logger.info(
                f"ResNet50 Prediction: {resnet['full_prediction']} "
                f"(main: {resnet['main_tank']} {resnet['main_tank_confidence']:.2%}, "
                f"mod: {resnet['modification']} {resnet['modification_confidence']:.2%}) "
                f"for file: {file.filename}"
            )
        
        if results.get('efficientnet'):
            efficientnet = results['efficientnet']
            logger.info(
                f"EfficientNet Prediction: {efficientnet['full_prediction']} "
                f"(main: {efficientnet['main_tank']} {efficientnet['main_tank_confidence']:.2%}, "
                f"mod: {efficientnet['modification']} {efficientnet['modification_confidence']:.2%}) "
                f"for file: {file.filename}"
            )
        
        # Format response for frontend compatibility
        # Use ResNet50 as primary for backward compatibility
        primary_result = results.get('resnet50') or results.get('efficientnet')
        
        response = {
            "success": True,
            "tank_type": primary_result["full_prediction"] if primary_result else "Unknown",  # For backward compatibility
            "confidence": primary_result["overall_confidence"] if primary_result else 0.0,  # For backward compatibility
            "resnet50": {
                "main_tank": results["resnet50"]["main_tank"] if results.get("resnet50") else None,
                "modification": results["resnet50"]["modification"] if results.get("resnet50") else None,
                "full_prediction": results["resnet50"]["full_prediction"] if results.get("resnet50") else None,
                "main_tank_confidence": round(results["resnet50"]["main_tank_confidence"], 4) if results.get("resnet50") else 0.0,
                "modification_confidence": round(results["resnet50"]["modification_confidence"], 4) if results.get("resnet50") else 0.0,
                "overall_confidence": round(results["resnet50"]["overall_confidence"], 4) if results.get("resnet50") else 0.0,
                "level1_probabilities": {k: round(v, 4) for k, v in results["resnet50"]["level1_probabilities"].items()} if results.get("resnet50") else {},
                "level2_probabilities": {k: round(v, 4) for k, v in results["resnet50"]["level2_probabilities"].items()} if results.get("resnet50") and results["resnet50"].get("level2_probabilities") else {}
            },
            "efficientnet": {
                "main_tank": results["efficientnet"]["main_tank"] if results.get("efficientnet") else None,
                "modification": results["efficientnet"]["modification"] if results.get("efficientnet") else None,
                "full_prediction": results["efficientnet"]["full_prediction"] if results.get("efficientnet") else None,
                "main_tank_confidence": round(results["efficientnet"]["main_tank_confidence"], 4) if results.get("efficientnet") else 0.0,
                "modification_confidence": round(results["efficientnet"]["modification_confidence"], 4) if results.get("efficientnet") else 0.0,
                "overall_confidence": round(results["efficientnet"]["overall_confidence"], 4) if results.get("efficientnet") else 0.0,
                "level1_probabilities": {k: round(v, 4) for k, v in results["efficientnet"]["level1_probabilities"].items()} if results.get("efficientnet") else {},
                "level2_probabilities": {k: round(v, 4) for k, v in results["efficientnet"]["level2_probabilities"].items()} if results.get("efficientnet") and results["efficientnet"].get("level2_probabilities") else {}
            },
            # Legacy format for backward compatibility
            "prediction": {
                "main_tank": primary_result["main_tank"] if primary_result else None,
                "modification": primary_result["modification"] if primary_result else None,
                "full_prediction": primary_result["full_prediction"] if primary_result else None,
                "main_tank_confidence": round(primary_result["main_tank_confidence"], 4) if primary_result else 0.0,
                "modification_confidence": round(primary_result["modification_confidence"], 4) if primary_result else 0.0,
                "overall_confidence": round(primary_result["overall_confidence"], 4) if primary_result else 0.0
            } if primary_result else {},
            "probabilities": {
                "level1": {k: round(v, 4) for k, v in primary_result["level1_probabilities"].items()} if primary_result else {},
                "level2": {k: round(v, 4) for k, v in primary_result["level2_probabilities"].items()} if primary_result and primary_result.get("level2_probabilities") else {}
            } if primary_result else {}
        }
        
        return JSONResponse(content=response)
        
    except FileNotFoundError as e:
        logger.error(f"File not found: {e}")
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        logger.error(f"Prediction error: {e}")
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")
    finally:
        # Clean up temporary file
        if temp_file_path.exists():
            temp_file_path.unlink()


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)

