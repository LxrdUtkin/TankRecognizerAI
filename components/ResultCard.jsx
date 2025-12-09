import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'

const ResultCard = ({ result, fileName }) => {
  const navigate = useNavigate()

  const tankDescriptions = {
    'Abrams': 'The M1 Abrams is a third-generation American main battle tank, known for its powerful 120mm gun and advanced armor protection.',
    'M60': 'The M60 Patton is an American second-generation main battle tank, widely used during the Cold War.',
    'T72': 'The T-72 is a Soviet-designed main battle tank that entered production in 1971, widely exported and used by many countries.',
    'T80': 'The T-80 is a Soviet third-generation main battle tank, featuring gas turbine engine and advanced armor.',
    'T90': 'The T-90 is a Russian third-generation main battle tank, an evolution of the T-72 with improved armor and fire control systems.',
    'T64': 'The T-64 is a Soviet second-generation main battle tank, known for its composite armor and autoloader.',
    'T55': 'The T-55 is a Soviet first-generation main battle tank, one of the most produced tanks in history.',
    'T62': 'The T-62 is a Soviet main battle tank, featuring a smoothbore 115mm gun.',
    'Armata': 'The T-14 Armata is a Russian fourth-generation main battle tank with unmanned turret and advanced systems.',
    'Leopard2': 'The Leopard 2 is a German main battle tank, considered one of the best tanks in the world with excellent firepower and mobility.',
    'Challenger': 'The Challenger is a British main battle tank, known for its Chobham armor and 120mm rifled gun.',
    'Chieftain': 'The Chieftain is a British main battle tank, known for its powerful 120mm rifled gun.',
    'Merkava': 'The Merkava is an Israeli main battle tank, unique for its front-mounted engine design providing enhanced crew protection.',
    'Leclerc': 'The Leclerc is a French main battle tank, featuring advanced automation and one of the fastest autoloaders in the world.',
    'AMX': 'The AMX series are French tanks, including AMX-13, AMX-30, and AMX-40 variants.',
    'Type99': 'The Type 99 is a Chinese third-generation main battle tank, featuring advanced composite armor.',
    'Type96': 'The Type 96 is a Chinese second-generation main battle tank.',
    'Type90': 'The Type 90 is a Japanese main battle tank, featuring advanced fire control systems.',
    'Type74': 'The Type 74 is a Japanese second-generation main battle tank.',
    'Type98': 'The Type 98 is a Chinese main battle tank prototype.',
    'Type80': 'The Type 80 is a Chinese main battle tank.',
    'Type63': 'The Type 63 is a Chinese light tank.',
    'Type62': 'Light tanks and armored vehicles from various countries.',
    'VT': 'The VT series are Chinese export main battle tanks (VT-2, VT-4, VT-5).',
    'K1': 'The K1 is a South Korean main battle tank, based on the M1 Abrams design.',
    'K2': 'The K2 Black Panther is a South Korean third-generation main battle tank.',
    'Arjun': 'The Arjun is an Indian main battle tank, developed domestically.',
    'Altay': 'The Altay is a Turkish third-generation main battle tank.',
    'Oplot': 'The Oplot is a Ukrainian main battle tank, an upgraded version of the T-84.',
    'T84': 'The T-84 is a Ukrainian main battle tank, based on the T-80UD.',
    'PT91': 'The PT-91 Twardy is a Polish main battle tank, an upgraded T-72 variant.',
    'PL01': 'The PL-01 is a Polish stealth tank concept.',
    'Zulfiqar': 'The Zulfiqar is an Iranian main battle tank series.',
    'Karrar': 'The Karrar is an Iranian main battle tank, based on the T-72.',
    'AlKhalid': 'The Al-Khalid is a Pakistani main battle tank, developed with Chinese assistance.',
    'M84': 'The M-84 is a Yugoslav main battle tank, based on the T-72.',
    'Ariete': 'The C1 Ariete is an Italian main battle tank.',
    'Osorio': 'The Osório is a Brazilian main battle tank.',
    'Revolution': 'The Revolution is a Jordanian main battle tank upgrade.',
    'TAM': 'The TAM is an Argentine medium tank.',
    'CV90': 'The CV90 is a Swedish infantry fighting vehicle family.',
    'Sprut': 'The Sprut-SD is a Russian self-propelled anti-tank gun.'
  }

  // Підтримка як старого, так і нового формату відповіді
  // ResNet50 results
  const resnetResult = result.resnet50 || result.prediction || null
  const resnetTankType = resnetResult?.full_prediction || result.tank_type
  const resnetMainTank = resnetResult?.main_tank || resnetTankType.split(' ')[0]
  const resnetModification = resnetResult?.modification
  const resnetConfidence = resnetResult?.overall_confidence || result.confidence
  const resnetMainTankConfidence = resnetResult?.main_tank_confidence
  const resnetModificationConfidence = resnetResult?.modification_confidence
  
  // EfficientNet results
  const efficientnetResult = result.efficientnet || null
  const efficientnetTankType = efficientnetResult?.full_prediction || null
  const efficientnetMainTank = efficientnetResult?.main_tank || null
  const efficientnetModification = efficientnetResult?.modification
  const efficientnetConfidence = efficientnetResult?.overall_confidence || 0.0
  const efficientnetMainTankConfidence = efficientnetResult?.main_tank_confidence
  const efficientnetModificationConfidence = efficientnetResult?.modification_confidence
  
  // Use ResNet50 for description (fallback to EfficientNet if ResNet50 not available)
  const mainTank = resnetMainTank || efficientnetMainTank || 'Unknown'
  const description = tankDescriptions[mainTank] || 'A main battle tank with advanced capabilities.'

  const handleShowDetails = () => {
    // Save result to localStorage for analytics page
    const history = JSON.parse(localStorage.getItem('tankHistory') || '[]')
    const newEntry = {
      ...result,
      fileName,
      imagePreview: result.imagePreview, // Зберігаємо preview зображення
      timestamp: new Date().toISOString()
    }
    history.unshift(newEntry)
    localStorage.setItem('tankHistory', JSON.stringify(history))
    
    navigate('/analytics', { state: { currentResult: result } })
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="bg-military-gray rounded-lg p-6 border border-military-olive/30 mt-6"
    >
      <h2 className="text-2xl font-bold mb-4 text-text-light">Analysis Results</h2>

      <div className="space-y-4">
        {/* ResNet50 Results */}
        {resnetResult && (
          <div className="bg-military-dark rounded-lg p-4 border border-military-olive/20">
            <h3 className="text-lg font-semibold mb-3 text-military-olive">ResNet50 Prediction</h3>
            <div className="flex items-center justify-between mb-2">
              <span className="text-text-light/70">Tank Type:</span>
              <span className="text-2xl font-bold text-military-olive">{resnetTankType}</span>
            </div>
            {resnetModification && (
              <div className="flex items-center justify-between mb-2">
                <span className="text-text-light/70">Modification:</span>
                <span className="text-lg font-semibold text-text-light">{resnetModification}</span>
              </div>
            )}
            {resnetMainTankConfidence && resnetModificationConfidence && (
              <div className="mt-3 pt-3 border-t border-military-olive/20 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-text-light/70">Main Tank Confidence:</span>
                  <span className="text-lg font-semibold text-text-light">{(resnetMainTankConfidence * 100).toFixed(1)}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-text-light/70">Modification Confidence:</span>
                  <span className="text-lg font-semibold text-text-light">{(resnetModificationConfidence * 100).toFixed(1)}%</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* EfficientNet Results */}
        {efficientnetResult && (
          <div className="bg-military-dark rounded-lg p-4 border border-blue-500/20">
            <h3 className="text-lg font-semibold mb-3 text-blue-400">EfficientNet Prediction</h3>
            <div className="flex items-center justify-between mb-2">
              <span className="text-text-light/70">Tank Type:</span>
              <span className="text-2xl font-bold text-blue-400">{efficientnetTankType}</span>
            </div>
            {efficientnetModification && (
              <div className="flex items-center justify-between mb-2">
                <span className="text-text-light/70">Modification:</span>
                <span className="text-lg font-semibold text-text-light">{efficientnetModification}</span>
              </div>
            )}
            {efficientnetMainTankConfidence && efficientnetModificationConfidence && (
              <div className="mt-3 pt-3 border-t border-blue-500/20 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-text-light/70">Main Tank Confidence:</span>
                  <span className="text-lg font-semibold text-text-light">{(efficientnetMainTankConfidence * 100).toFixed(1)}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-text-light/70">Modification Confidence:</span>
                  <span className="text-lg font-semibold text-text-light">{(efficientnetModificationConfidence * 100).toFixed(1)}%</span>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="bg-military-dark rounded-lg p-4 border border-military-olive/20">
          <p className="text-text-light/80 text-sm leading-relaxed">{description}</p>
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleShowDetails}
          className="w-full bg-military-olive hover:bg-military-olive/80 text-text-light font-semibold py-3 px-6 rounded-lg transition-colors"
        >
          Show Details
        </motion.button>
      </div>
    </motion.div>
  )
}

export default ResultCard

