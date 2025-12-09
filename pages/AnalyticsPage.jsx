import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'

const AnalyticsPage = () => {
  const location = useLocation()
  const [currentResult, setCurrentResult] = useState(null)
  const [history, setHistory] = useState([])

  useEffect(() => {
    // Get current result from navigation state or latest from history
    if (location.state?.currentResult) {
      setCurrentResult(location.state.currentResult)
    } else {
      const savedHistory = JSON.parse(localStorage.getItem('tankHistory') || '[]')
      if (savedHistory.length > 0) {
        setCurrentResult(savedHistory[0])
      }
    }

    // Load history
    const savedHistory = JSON.parse(localStorage.getItem('tankHistory') || '[]')
    setHistory(savedHistory)
  }, [location])

  const prepareChartData = (modelName, level = 'level1') => {
    if (!currentResult) return []

    // Отримуємо дані для конкретної моделі
    const modelData = currentResult[modelName] || currentResult.prediction || {}
    const probs = modelData.level1_probabilities || currentResult.probabilities?.[level] || currentResult.probabilities || {}
    
    return Object.entries(probs)
      .map(([tankType, probability]) => ({
        tankType,
        probability: typeof probability === 'number' ? (probability * 100).toFixed(1) : '0.0'
      }))
      .filter(item => !isNaN(parseFloat(item.probability)))
      .sort((a, b) => parseFloat(b.probability) - parseFloat(a.probability))
  }

  const prepareLevel2ChartData = (modelName) => {
    if (!currentResult) return []
    
    // Отримуємо дані для конкретної моделі
    const modelData = currentResult[modelName] || {}
    const probs = modelData.level2_probabilities || currentResult.probabilities?.level2 || {}
    
    return Object.entries(probs)
      .map(([modification, probability]) => ({
        modification,
        probability: typeof probability === 'number' ? (probability * 100).toFixed(1) : '0.0'
      }))
      .filter(item => !isNaN(parseFloat(item.probability)))
      .sort((a, b) => parseFloat(b.probability) - parseFloat(a.probability))
  }

  // Дані для ResNet50
  const resnetChartData = prepareChartData('resnet50', 'level1')
  const resnetLevel2ChartData = prepareLevel2ChartData('resnet50')
  
  // Дані для EfficientNet
  const efficientnetChartData = prepareChartData('efficientnet', 'level1')
  const efficientnetLevel2ChartData = prepareLevel2ChartData('efficientnet')
  
  const colors = ['#6b705c', '#8b9a7a', '#a5b896', '#bfc6b2']
  const efficientnetColors = ['#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe']
  
  // Всі можливі основні типи танків
  const allMainTanks = [
    { name: 'T64', country: 'Soviet/Ukrainian', variants: ['T-64A', 'T-64B', 'T-64BV', 'T-64BM Bulat'] },
    { name: 'T72', country: 'Soviet/Russian', variants: ['T-72A', 'T-72B', 'T-72B3', 'T-72BA', 'T-72M1'] },
    { name: 'T80', country: 'Soviet/Russian', variants: ['T-80B', 'T-80BV', 'T-80BVM', 'T-80U'] },
    { name: 'Leopard2', country: 'German', variants: ['Leopard 2A4', 'Leopard 2A5', 'Leopard 2A6', 'Leopard 2A7'] },
    { name: 'Abrams', country: 'American', variants: ['M1', 'M1A1', 'M1A2', 'M1A2 SEPv3'] }
  ]

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-8"
      >
        <h1 className="text-4xl font-bold mb-4 text-text-light">Analytics</h1>
        <p className="text-text-light/70 text-lg">
          Detailed analysis of tank identification results
        </p>
      </motion.div>

      {currentResult ? (
        <div className="space-y-6">
          {/* ResNet50 Section */}
          {(currentResult.resnet50 || currentResult.prediction) && (
            <>
              {/* ResNet50 Confidence Card */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="bg-military-gray rounded-lg p-6 border border-military-olive/30"
              >
                <h2 className="text-2xl font-bold mb-4 text-military-olive">ResNet50 Model Confidence</h2>
                <div className="flex items-center space-x-4">
                  <div className="flex-1">
                    <div className="flex justify-between mb-2">
                      <span className="text-text-light/70">Predicted Type:</span>
                      <span className="text-xl font-bold text-military-olive">
                        {currentResult.resnet50?.full_prediction || currentResult.prediction?.full_prediction || currentResult.tank_type}
                      </span>
                    </div>
                    {(currentResult.resnet50?.main_tank || currentResult.prediction?.main_tank) && (
                      <div className="mb-2 text-sm">
                        <span className="text-text-light/70">Main Tank: </span>
                        <span className="text-text-light font-semibold">
                          {currentResult.resnet50?.main_tank || currentResult.prediction?.main_tank}
                        </span>
                        {(currentResult.resnet50?.modification || currentResult.prediction?.modification) && (
                          <>
                            <span className="text-text-light/70 mx-2">•</span>
                            <span className="text-text-light/70">Modification: </span>
                            <span className="text-text-light font-semibold">
                              {currentResult.resnet50?.modification || currentResult.prediction?.modification}
                            </span>
                          </>
                        )}
                      </div>
                    )}
                    {(currentResult.resnet50?.main_tank_confidence || currentResult.prediction?.main_tank_confidence) && (
                      <div className="mt-3 space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-text-light/70">Main Tank Confidence:</span>
                          <span className="text-lg font-semibold text-military-olive">
                            {((currentResult.resnet50?.main_tank_confidence || currentResult.prediction?.main_tank_confidence) * 100).toFixed(1)}%
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-text-light/70">Modification Confidence:</span>
                          <span className="text-lg font-semibold text-military-olive">
                            {((currentResult.resnet50?.modification_confidence || currentResult.prediction?.modification_confidence) * 100).toFixed(1)}%
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>

              {/* ResNet50 Level 1 Probability Chart */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="bg-military-gray rounded-lg p-6 border border-military-olive/30"
              >
                <h2 className="text-2xl font-bold mb-4 text-military-olive">ResNet50: Level 1 - Main Tank Probabilities</h2>
                {resnetChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={resnetChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#6b705c" opacity={0.3} />
                      <XAxis
                        dataKey="tankType"
                        stroke="#f8f9fa"
                        style={{ fontSize: '12px' }}
                        angle={-45}
                        textAnchor="end"
                        height={80}
                      />
                      <YAxis
                        stroke="#f8f9fa"
                        style={{ fontSize: '12px' }}
                        label={{ value: 'Probability (%)', angle: -90, position: 'insideLeft', fill: '#f8f9fa' }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#2d2f2d',
                          border: '1px solid #6b705c',
                          borderRadius: '8px',
                          color: '#f8f9fa'
                        }}
                        formatter={(value) => `${value}%`}
                      />
                      <Bar dataKey="probability" radius={[8, 8, 0, 0]}>
                        {resnetChartData.map((entry, index) => (
                          <Cell key={`resnet-cell-${index}`} fill={colors[index % colors.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center py-8 text-text-light/70">
                    No ResNet50 level 1 probabilities available
                  </div>
                )}
              </motion.div>

              {/* ResNet50 Level 2 Probability Chart */}
              {resnetLevel2ChartData.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: 0.25 }}
                  className="bg-military-gray rounded-lg p-6 border border-military-olive/30"
                >
                  <h2 className="text-2xl font-bold mb-4 text-military-olive">
                    ResNet50: Level 2 - Modification Probabilities ({currentResult.resnet50?.main_tank || currentResult.prediction?.main_tank || 'Unknown'})
                  </h2>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={resnetLevel2ChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#6b705c" opacity={0.3} />
                      <XAxis
                        dataKey="modification"
                        stroke="#f8f9fa"
                        style={{ fontSize: '12px' }}
                        angle={-45}
                        textAnchor="end"
                        height={80}
                      />
                      <YAxis
                        stroke="#f8f9fa"
                        style={{ fontSize: '12px' }}
                        label={{ value: 'Probability (%)', angle: -90, position: 'insideLeft', fill: '#f8f9fa' }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#2d2f2d',
                          border: '1px solid #6b705c',
                          borderRadius: '8px',
                          color: '#f8f9fa'
                        }}
                        formatter={(value) => `${value}%`}
                      />
                      <Bar dataKey="probability" radius={[8, 8, 0, 0]}>
                        {resnetLevel2ChartData.map((entry, index) => (
                          <Cell key={`resnet-l2-cell-${index}`} fill={colors[index % colors.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </motion.div>
              )}
            </>
          )}

          {/* EfficientNet Section */}
          {currentResult.efficientnet && (
            <>
              {/* EfficientNet Confidence Card */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="bg-military-gray rounded-lg p-6 border border-blue-500/30"
              >
                <h2 className="text-2xl font-bold mb-4 text-blue-400">EfficientNet Model Confidence</h2>
                <div className="flex items-center space-x-4">
                  <div className="flex-1">
                    <div className="flex justify-between mb-2">
                      <span className="text-text-light/70">Predicted Type:</span>
                      <span className="text-xl font-bold text-blue-400">
                        {currentResult.efficientnet.full_prediction}
                      </span>
                    </div>
                    {currentResult.efficientnet.main_tank && (
                      <div className="mb-2 text-sm">
                        <span className="text-text-light/70">Main Tank: </span>
                        <span className="text-text-light font-semibold">
                          {currentResult.efficientnet.main_tank}
                        </span>
                        {currentResult.efficientnet.modification && (
                          <>
                            <span className="text-text-light/70 mx-2">•</span>
                            <span className="text-text-light/70">Modification: </span>
                            <span className="text-text-light font-semibold">
                              {currentResult.efficientnet.modification}
                            </span>
                          </>
                        )}
                      </div>
                    )}
                    {currentResult.efficientnet.main_tank_confidence && (
                      <div className="mt-3 space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-text-light/70">Main Tank Confidence:</span>
                          <span className="text-lg font-semibold text-blue-400">
                            {(currentResult.efficientnet.main_tank_confidence * 100).toFixed(1)}%
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-text-light/70">Modification Confidence:</span>
                          <span className="text-lg font-semibold text-blue-400">
                            {(currentResult.efficientnet.modification_confidence * 100).toFixed(1)}%
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>

              {/* EfficientNet Level 1 Probability Chart */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.35 }}
                className="bg-military-gray rounded-lg p-6 border border-blue-500/30"
              >
                <h2 className="text-2xl font-bold mb-4 text-blue-400">EfficientNet: Level 1 - Main Tank Probabilities</h2>
                {efficientnetChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={efficientnetChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#3b82f6" opacity={0.3} />
                      <XAxis
                        dataKey="tankType"
                        stroke="#f8f9fa"
                        style={{ fontSize: '12px' }}
                        angle={-45}
                        textAnchor="end"
                        height={80}
                      />
                      <YAxis
                        stroke="#f8f9fa"
                        style={{ fontSize: '12px' }}
                        label={{ value: 'Probability (%)', angle: -90, position: 'insideLeft', fill: '#f8f9fa' }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#2d2f2d',
                          border: '1px solid #3b82f6',
                          borderRadius: '8px',
                          color: '#f8f9fa'
                        }}
                        formatter={(value) => `${value}%`}
                      />
                      <Bar dataKey="probability" radius={[8, 8, 0, 0]}>
                        {efficientnetChartData.map((entry, index) => (
                          <Cell key={`efficientnet-cell-${index}`} fill={efficientnetColors[index % efficientnetColors.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center py-8 text-text-light/70">
                    No EfficientNet level 1 probabilities available
                  </div>
                )}
              </motion.div>

              {/* EfficientNet Level 2 Probability Chart */}
              {efficientnetLevel2ChartData.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: 0.4 }}
                  className="bg-military-gray rounded-lg p-6 border border-blue-500/30"
                >
                  <h2 className="text-2xl font-bold mb-4 text-blue-400">
                    EfficientNet: Level 2 - Modification Probabilities ({currentResult.efficientnet.main_tank || 'Unknown'})
                  </h2>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={efficientnetLevel2ChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#3b82f6" opacity={0.3} />
                      <XAxis
                        dataKey="modification"
                        stroke="#f8f9fa"
                        style={{ fontSize: '12px' }}
                        angle={-45}
                        textAnchor="end"
                        height={80}
                      />
                      <YAxis
                        stroke="#f8f9fa"
                        style={{ fontSize: '12px' }}
                        label={{ value: 'Probability (%)', angle: -90, position: 'insideLeft', fill: '#f8f9fa' }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#2d2f2d',
                          border: '1px solid #3b82f6',
                          borderRadius: '8px',
                          color: '#f8f9fa'
                        }}
                        formatter={(value) => `${value}%`}
                      />
                      <Bar dataKey="probability" radius={[8, 8, 0, 0]}>
                        {efficientnetLevel2ChartData.map((entry, index) => (
                          <Cell key={`efficientnet-l2-cell-${index}`} fill={efficientnetColors[index % efficientnetColors.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </motion.div>
              )}
            </>
          )}

          {/* All Possible Tanks Table */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="bg-military-gray rounded-lg p-6 border border-military-olive/30"
          >
            <h2 className="text-2xl font-bold mb-4 text-text-light">All Supported Tank Types</h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-military-olive/30">
                    <th className="text-left p-3 text-text-light font-semibold">Main Tank</th>
                    <th className="text-left p-3 text-text-light font-semibold">Country</th>
                    <th className="text-left p-3 text-text-light font-semibold">Modifications</th>
                  </tr>
                </thead>
                <tbody>
                  {allMainTanks.map((tank, index) => (
                    <tr
                      key={tank.name}
                      className={`border-b border-military-olive/10 ${
                        currentResult?.prediction?.main_tank === tank.name
                          ? 'bg-military-olive/20'
                          : 'hover:bg-military-dark/50'
                      }`}
                    >
                      <td className="p-3 text-military-olive font-semibold">{tank.name}</td>
                      <td className="p-3 text-text-light/80">{tank.country}</td>
                      <td className="p-3">
                        <div className="flex flex-wrap gap-2">
                          {tank.variants.map((variant) => (
                            <span
                              key={variant}
                              className={`px-2 py-1 rounded text-xs ${
                                currentResult?.prediction?.modification === variant
                                  ? 'bg-military-olive text-text-light font-semibold'
                                  : 'bg-military-dark text-text-light/70'
                              }`}
                            >
                              {variant}
                            </span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>

          {/* Comparison Section */}
          {history.length > 1 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="bg-military-gray rounded-lg p-6 border border-military-olive/30"
            >
              <h2 className="text-2xl font-bold mb-4 text-text-light">Recent Predictions</h2>
              <div className="space-y-2">
                {history.slice(0, 5).map((entry, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center p-3 bg-military-dark rounded-lg border border-military-olive/20"
                  >
                    <span className="text-text-light">{entry.tank_type}</span>
                    <span className="text-military-olive font-semibold">
                      {(entry.confidence * 100).toFixed(1)}%
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12"
        >
          <p className="text-text-light/70 text-lg">
            No analysis data available. Upload an image first.
          </p>
        </motion.div>
      )}
    </div>
  )
}

export default AnalyticsPage





