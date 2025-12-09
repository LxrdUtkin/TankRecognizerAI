import { useState } from 'react'
import { motion } from 'framer-motion'
import UploadCard from '../components/UploadCard'
import ResultCard from '../components/ResultCard'

const UploadPage = () => {
  const [predictionResult, setPredictionResult] = useState(null)
  const [fileName, setFileName] = useState(null)

  const handlePredictionComplete = (result, file, imagePreview) => {
    setPredictionResult(result)
    setFileName(file)
    // Зберігаємо preview для можливості відображення в історії
    if (imagePreview) {
      result.imagePreview = imagePreview
    }
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-8"
      >
        <h1 className="text-4xl font-bold mb-4 text-text-light">
          Tank Identifier AI
        </h1>
        <p className="text-text-light/70 text-lg">
          Upload an image of a tank to identify its type using AI
        </p>
      </motion.div>

      <UploadCard onPredictionComplete={handlePredictionComplete} />

      {predictionResult && (
        <ResultCard result={predictionResult} fileName={fileName} />
      )}
    </div>
  )
}

export default UploadPage

