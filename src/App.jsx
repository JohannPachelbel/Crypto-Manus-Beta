import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card } from '@/components/ui/card.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { Copy, Download, Upload, TrendingUp, TrendingDown } from 'lucide-react'
import domtoimage from 'dom-to-image'
import vavilonLogo from './assets/vavilon-logo.png'
import './App.css'

function App() {
  const [csvData, setCsvData] = useState('')
  const [parsedData, setParsedData] = useState([])
  const [isGenerating, setIsGenerating] = useState(false)
  const visualizationRef = useRef(null)

  const sampleData = `НАЗВАНИЕ,ТИКЕР,СТОИМОСТЬ,ИЗМЕНЕНИЕ ЗА ДЕНЬ в стоимости (+/-),ИЗМЕНЕНИЕ ЗА ДЕНЬ в % (+/-)
USDT/RUB,USDT,₽79.98,+0.01,+0.01%
Bitcoin,BTC,116854.73,-34.95,-0.03%
Ethereum,ETH,4272.04,+226.99,+5.61%
Solana,SOL,245.67,+12.34,+5.29%
Cardano,ADA,1.23,-0.05,-3.90%`

  const loadSampleData = () => {
    setCsvData(sampleData)
    parseCSV(sampleData)
  }

  const parseCSV = (data) => {
    const lines = data.trim().split('\n')
    if (lines.length < 2) return

    const headers = lines[0].split(',')
    const parsed = []

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',')
      if (values.length >= 5) {
        parsed.push({
          name: values[0],
          ticker: values[1],
          price: values[2],
          priceChange: values[3],
          percentChange: values[4]
        })
      }
    }
    setParsedData(parsed)
  }

  const handleCSVChange = (e) => {
    const value = e.target.value
    setCsvData(value)
    if (value.trim()) {
      parseCSV(value)
    } else {
      setParsedData([])
    }
  }

  const formatPrice = (price, ticker) => {
    if (ticker === 'USDT' && price.includes('₽')) {
      return price
    }
    if (ticker !== 'USDT' && !price.includes('$') && !price.includes('₽')) {
      return `$${price}`
    }
    return price
  }

  const getChangeColor = (change) => {
    if (change.startsWith('+')) return 'text-emerald-400'
    if (change.startsWith('-')) return 'text-rose-400'
    return 'text-amber-300'
  }

  const getChangeIcon = (change) => {
    if (change.startsWith('+')) return <TrendingUp className="w-4 h-4" />
    if (change.startsWith('-')) return <TrendingDown className="w-4 h-4" />
    return null
  }

  const copyToClipboard = async () => {
    if (!visualizationRef.current) return
    
    try {
      setIsGenerating(true)
      
      const blob = await domtoimage.toBlob(visualizationRef.current, {
        width: 800,
        height: 800,
        quality: 1,
        bgcolor: 'transparent',
        style: {
          margin: '0',
          padding: '0'
        }
      })
      
      try {
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': blob })
        ])
        alert('Изображение скопировано в буфер обмена!')
      } catch (err) {
        console.error('Ошибка копирования:', err)
        alert('Ошибка копирования изображения')
      }
      setIsGenerating(false)
    } catch (err) {
      console.error('Ошибка генерации изображения:', err)
      alert('Ошибка генерации изображения')
      setIsGenerating(false)
    }
  }

  const downloadImage = async () => {
    if (!visualizationRef.current) return
    
    try {
      setIsGenerating(true)
      
      const blob = await domtoimage.toBlob(visualizationRef.current, {
        width: 800,
        height: 800,
        quality: 1,
        bgcolor: 'transparent',
        style: {
          margin: '0',
          padding: '0'
        }
      })
      
      const url = URL.createObjectURL(blob)
      
      // Check if mobile device
      const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
      
      if (isMobile && navigator.share) {
        // Use Web Share API on mobile
        const file = new File([blob], 'crypto-rates.png', { type: 'image/png' })
        navigator.share({
          title: 'Биржевые курсы криптовалют',
          text: 'Актуальные курсы криптовалют от VAVILON',
          files: [file]
        }).catch(err => {
          console.error('Ошибка шаринга:', err)
          // Fallback to download
          downloadFallback(url)
        })
      } else {
        // Regular download
        downloadFallback(url)
      }
      
      setIsGenerating(false)
    } catch (err) {
      console.error('Ошибка генерации изображения:', err)
      alert('Ошибка генерации изображения')
      setIsGenerating(false)
    }
  }

  const downloadFallback = (url) => {
    const link = document.createElement('a')
    link.href = url
    link.download = 'crypto-rates.png'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 bg-clip-text text-transparent mb-2">
            Генератор визуализации криптовалют
          </h1>
          <p className="text-slate-400">
            Создайте красивую визуализацию курсов криптовалют для публикации в Telegram
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* CSV Input Section */}
          <Card className="p-6 bg-slate-800/50 border-slate-700">
            <h2 className="text-xl font-semibold text-amber-300 mb-4 flex items-center gap-2">
              <Upload className="w-5 h-5" />
              Данные CSV
            </h2>
            
            <Button 
              onClick={loadSampleData}
              className="w-full mb-4 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-slate-900 font-medium"
            >
              <Upload className="w-4 h-4 mr-2" />
              Загрузить пример данных
            </Button>

            <Textarea
              value={csvData}
              onChange={handleCSVChange}
              placeholder="Вставьте CSV данные в формат:
НАЗВАНИЕ,ТИКЕР,СТОИМОСТЬ,ИЗМЕНЕНИЕ ЗА ДЕНЬ в стоимости (+/-),ИЗМЕНЕНИЕ ЗА ДЕНЬ в % (+/-)
USDT/RUB,USDT,₽79.98,+0.01,+0.01%
Bitcoin,BTC,116854.73,-34.95,-0.03%"
              className="min-h-[200px] bg-slate-900/50 border-slate-600 text-slate-200 placeholder:text-slate-500"
            />
            
            {parsedData.length > 0 && (
              <p className="text-sm text-emerald-400 mt-2 flex items-center gap-1">
                ✓ Обработано {parsedData.length} записей
              </p>
            )}
          </Card>

          {/* Visualization Preview */}
          <Card className="p-6 bg-slate-800/50 border-slate-700">
            <h2 className="text-xl font-semibold text-amber-300 mb-4">
              Предварительный просмотр
            </h2>
            
            {parsedData.length > 0 ? (
              <div className="space-y-4">
                {/* Square Visualization Container */}
                <div className="flex justify-center">
                  <div 
                    ref={visualizationRef}
                    className="relative overflow-hidden"
                    style={{ 
                      width: '500px',
                      height: '500px',
                      aspectRatio: '1:1',
                      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 20%, #374151 40%, #d97706 70%, #f59e0b 100%)',
                      borderRadius: '24px',
                      padding: '32px',
                      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.8), inset 0 0 100px rgba(217, 119, 6, 0.1)'
                    }}
                  >
                    {/* Decorative Background Elements */}
                    <div className="absolute inset-0 opacity-20">
                      <div className="absolute top-8 right-8 w-32 h-32 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full blur-3xl"></div>
                      <div className="absolute bottom-8 left-8 w-24 h-24 bg-gradient-to-br from-yellow-400 to-amber-500 rounded-full blur-2xl"></div>
                      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-40 h-40 bg-gradient-to-br from-orange-400 to-amber-600 rounded-full blur-3xl opacity-40"></div>
                    </div>

                    {/* Geometric Pattern Overlay */}
                    <div className="absolute inset-0 opacity-10">
                      <svg width="100%" height="100%" viewBox="0 0 500 500">
                        <defs>
                          <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
                            <path d="M 50 0 L 0 0 0 50" fill="none" stroke="#f59e0b" strokeWidth="0.5"/>
                          </pattern>
                        </defs>
                        <rect width="100%" height="100%" fill="url(#grid)" />
                      </svg>
                    </div>

                    {/* Header with Prominent Logo */}
                    <div className="relative z-10 text-center mb-6">
                      <div className="flex items-center justify-center gap-4 mb-3">
                        <div className="relative">
                          <div className="absolute inset-0 bg-gradient-to-r from-amber-400 to-yellow-500 rounded-full blur-lg opacity-50"></div>
                          <img 
                            src={vavilonLogo} 
                            alt="VAVILON" 
                            className="relative w-20 h-20 drop-shadow-2xl"
                          />
                        </div>
                        <div className="text-left">
                          <h1 className="text-2xl font-bold bg-gradient-to-r from-amber-100 via-yellow-200 to-amber-300 bg-clip-text text-transparent leading-tight">
                            Биржевые курсы
                          </h1>
                          <h2 className="text-xl font-bold bg-gradient-to-r from-amber-100 via-yellow-200 to-amber-300 bg-clip-text text-transparent leading-tight">
                            криптовалют
                          </h2>
                        </div>
                      </div>
                    </div>

                    {/* Crypto Data Grid */}
                    <div className="relative z-10 space-y-2 mb-6">
                      {parsedData.map((item, index) => (
                        <div 
                          key={index}
                          className="relative overflow-hidden rounded-xl p-3"
                          style={{
                            background: 'linear-gradient(90deg, rgba(30, 41, 59, 0.9) 0%, rgba(55, 65, 81, 0.7) 100%)',
                            backdropFilter: 'blur(10px)',
                            border: '1px solid rgba(217, 119, 6, 0.3)',
                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3)'
                          }}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-3">
                                <div className="text-base font-bold text-amber-100">
                                  {item.name}
                                </div>
                                <div className="text-xs text-amber-300/80 font-medium px-2 py-1 bg-amber-500/20 rounded-full">
                                  {item.ticker}
                                </div>
                              </div>
                            </div>
                            
                            <div className="text-right">
                              <div className="text-lg font-bold text-slate-100">
                                {formatPrice(item.price, item.ticker)}
                              </div>
                              <div className={`flex items-center gap-1 justify-end text-sm font-medium ${getChangeColor(item.percentChange)}`}>
                                {getChangeIcon(item.percentChange)}
                                <span>{item.percentChange}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Footer with Prominent VAVILON Branding */}
                    <div className="relative z-10 text-center">
                      <div className="flex items-center justify-center gap-3 mb-2">
                        <div className="relative">
                          <div className="absolute inset-0 bg-gradient-to-r from-amber-400 to-yellow-500 rounded-full blur-md opacity-60"></div>
                          <img 
                            src={vavilonLogo} 
                            alt="VAVILON" 
                            className="relative w-14 h-14 drop-shadow-xl"
                          />
                        </div>
                        <div className="text-2xl font-bold bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-400 bg-clip-text text-transparent">
                          VAVILON
                        </div>
                      </div>
                      <div className="text-sm text-amber-200/90 font-medium">
                        Надёжный криптообменник
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <Button 
                    onClick={copyToClipboard}
                    disabled={isGenerating}
                    className="flex-1 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-medium"
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    {isGenerating ? 'Генерация...' : 'Скопировать'}
                  </Button>
                  
                  <Button 
                    onClick={downloadImage}
                    disabled={isGenerating}
                    className="flex-1 bg-gradient-to-r from-yellow-600 to-amber-600 hover:from-yellow-700 hover:to-amber-700 text-white font-medium"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    {isGenerating ? 'Генерация...' : 'Скачать'}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-slate-400">
                <Upload className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Загрузите CSV данные для предварительного просмотра</p>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}

export default App

