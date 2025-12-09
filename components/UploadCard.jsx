import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { motion } from 'framer-motion'
import axios from 'axios'

const UploadCard = ({ onPredictionComplete }) => {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const onDrop = useCallback((acceptedFiles) => {
    const selectedFile = acceptedFiles[0]
    if (selectedFile) {
      setFile(selectedFile)
      setError(null)
      
      // Create preview
      const reader = new FileReader()
      reader.onload = () => {
        setPreview(reader.result)
      }
      reader.readAsDataURL(selectedFile)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png']
    },
    maxFiles: 1
  })

  const handleAnalyze = async () => {
    if (!file) return

    setLoading(true)
    setError(null)

    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await axios.post('http://localhost:8000/predict', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      onPredictionComplete(response.data, file.name, preview)
      setFile(null)
      setPreview(null)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to analyze image')
      console.error('Prediction error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleClear = () => {
    setFile(null)
    setPreview(null)
    setError(null)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-military-gray rounded-lg p-6 border border-military-olive/30"
    >
      <h2 className="text-2xl font-bold mb-4 text-text-light">Upload Tank Image</h2>

      {!preview ? (
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors ${
            isDragActive
              ? 'border-military-olive bg-military-olive/10'
              : 'border-military-olive/50 hover:border-military-olive hover:bg-military-olive/5'
          }`}
        >
          <input {...getInputProps()} />
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="flex flex-col items-center space-y-4"
          >
            <div className="text-6xl">📤</div>
            <div>
              <p className="text-text-light font-medium">
                {isDragActive ? 'Drop the image here' : 'Drag & drop an image here'}
              </p>
              <p className="text-text-light/60 text-sm mt-2">or click to select</p>
            </div>
          </motion.div>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-4"
        >
          <div className="relative">
            <img
              src={preview}
              alt="Preview"
              className="w-full h-64 object-contain rounded-lg border border-military-olive/30"
            />
            <button
              onClick={handleClear}
              className="absolute top-2 right-2 bg-military-gray-hover hover:bg-red-600 text-text-light rounded-full p-2 transition-colors"
            >
              ✕
            </button>
          </div>
          <div className="flex space-x-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleAnalyze}
              disabled={loading}
              className="flex-1 bg-military-olive hover:bg-military-olive/80 text-text-light font-semibold py-3 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Analyzing...' : 'Analyze Tank'}
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleClear}
              className="bg-military-gray-hover hover:bg-military-gray text-text-light font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Clear
            </motion.button>
          </div>
        </motion.div>
      )}

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 p-4 bg-red-900/30 border border-red-600/50 rounded-lg text-red-300"
        >
          {error}
        </motion.div>
      )}
    </motion.div>
  )
}

export default UploadCard

