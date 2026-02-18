import { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts'

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#0088fe', '#00c49f']

function App() {
  const [cryptoData, setCryptoData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchCryptoData()
  }, [])

  const fetchCryptoData = async () => {
    try {
      const response = await fetch(
        'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=10&page=1&sparkline=false&price_change_percentage=48h'
      )
      if (!response.ok) throw new Error('Erro ao buscar dados')
      const data = await response.json()
      setCryptoData(data)
      setLoading(false)
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-2xl">Carregando...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-red-500 text-2xl">Erro: {error}</div>
      </div>
    )
  }

  const barChartData = cryptoData.slice(0, 6).map(coin => ({
    name: coin.symbol.toUpperCase(),
    price: coin.current_price,
  }))

  const pieChartData = cryptoData.slice(0, 6).map(coin => ({
    name: coin.name,
    value: coin.market_cap,
  }))

  const lineChartData = cryptoData.slice(0, 6).map(coin => ({
    name: coin.symbol.toUpperCase(),
    change: coin.price_change_percentage_24h || 0,
  }))

  return (
    <div className="min-h-screen bg-orange-500 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-white mb-2 text-center">Crypto Dashboard</h1>
        <p className="text-gray-400 text-center mb-8">Dados em tempo real via CoinGecko API</p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {cryptoData.slice(0, 6).map((coin, index) => (
            <div key={coin.id} className="bg-gray-800 rounded-xl p-6 shadow-lg hover:bg-gray-750 transition">
              <div className="flex items-center gap-4 mb-4">
                <img src={coin.image} alt={coin.name} className="w-10 h-10" />
                <div>
                  <h2 className="text-white font-bold text-lg">{coin.name}</h2>
                  <p className="text-gray-400 text-sm">{coin.symbol.toUpperCase()}</p>
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-2xl font-bold text-white">
                  ${coin.current_price.toLocaleString()}
                </p>
                <p className={`text-sm font-medium ${coin.price_change_percentage_24h >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {coin.price_change_percentage_24h >= 0 ? '↑' : '↓'} {Math.abs(coin.price_change_percentage_24h).toFixed(2)}% (24h)
                </p>
                <p className="text-gray-400 text-sm">
                  Market Cap: ${(coin.market_cap / 1e9).toFixed(2)}B
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gray-800 rounded-xl p-6 shadow-lg">
            <h3 className="text-white font-bold text-lg mb-4">Preço Atual (USD)</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={barChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="name" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }}
                  labelStyle={{ color: '#fff' }}
                />
                <Bar dataKey="price" fill="#8884d8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-gray-800 rounded-xl p-6 shadow-lg">
            <h3 className="text-white font-bold text-lg mb-4">Variação 24h (%)</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={lineChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="name" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }}
                  labelStyle={{ color: '#fff' }}
                />
                <Line type="monotone" dataKey="change" stroke="#82ca9d" strokeWidth={2} dot={{ fill: '#82ca9d', strokeWidth: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-gray-800 rounded-xl p-6 shadow-lg lg:col-span-2">
            <h3 className="text-white font-bold text-lg mb-4">Market Cap Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieChartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }}
                  labelStyle={{ color: '#fff' }}
                  formatter={(value) => `$${(value / 1e9).toFixed(2)}B`}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="mt-8 text-center">
          <button 
            onClick={fetchCryptoData}
            className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-lg transition"
          >
            Atualizar Dados
          </button>
        </div>
      </div>
    </div>
  )
}

export default App
