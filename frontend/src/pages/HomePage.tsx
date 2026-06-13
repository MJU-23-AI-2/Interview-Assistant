import { Link } from 'react-router-dom'

export default function HomePage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      {/* Hero Section */}
      <div className="text-center mb-10 sm:mb-12 animate-fade-in">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3 sm:mb-4">
          🎤 言之有物
        </h1>
        <p className="text-lg sm:text-xl text-gray-600">
          AI 驱动的演讲与面试语音纠偏平台
        </p>
        <p className="text-sm sm:text-base text-gray-500 mt-2">
          通过语音识别、声学分析和自然语言处理，帮你提升表达能力
        </p>
      </div>

      {/* 模式选择卡片 */}
      <div className="grid sm:grid-cols-2 gap-6 sm:gap-8 mb-12 sm:mb-16">
        {/* 演讲练习 */}
        <Link
          to="/record/speech"
          className="group block bg-white rounded-2xl shadow-lg card-hover overflow-hidden"
        >
          <div className="p-6 sm:p-8">
            <div className="text-4xl sm:text-5xl mb-4">🎯</div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2 group-hover:text-indigo-600 transition-colors">
              演讲练习
            </h2>
            <p className="text-sm sm:text-base text-gray-600 mb-4">
              练习演讲表达，获得专业的语音分析反馈
            </p>
            <ul className="text-sm text-gray-500 space-y-2">
              <li className="flex items-center space-x-2">
                <span className="text-green-500">✓</span>
                <span>语速分析 - 控制表达节奏</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="text-green-500">✓</span>
                <span>停顿检测 - 优化表达流畅度</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="text-green-500">✓</span>
                <span>语气词统计 - 减少口头禅</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="text-green-500">✓</span>
                <span>音调分析 - 增强感染力</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="text-green-500">✓</span>
                <span>自信度评估 - 提升演讲气场</span>
              </li>
            </ul>
          </div>
          <div className="bg-indigo-50 px-6 sm:px-8 py-3 sm:py-4 text-indigo-600 font-medium group-hover:bg-indigo-100 transition-colors">
            开始练习 →
          </div>
        </Link>

        {/* 面试模拟 */}
        <Link
          to="/record/interview"
          className="group block bg-white rounded-2xl shadow-lg card-hover overflow-hidden"
        >
          <div className="p-6 sm:p-8">
            <div className="text-4xl sm:text-5xl mb-4">💼</div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2 group-hover:text-indigo-600 transition-colors">
              面试模拟
            </h2>
            <p className="text-sm sm:text-base text-gray-600 mb-4">
              模拟面试场景，针对性提升面试表现
            </p>
            <ul className="text-sm text-gray-500 space-y-2">
              <li className="flex items-center space-x-2">
                <span className="text-green-500">✓</span>
                <span>STAR 法则评估 - 结构化回答</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="text-green-500">✓</span>
                <span>关键词命中 - 岗位匹配度</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="text-green-500">✓</span>
                <span>回答结构分析 - 逻辑清晰度</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="text-green-500">✓</span>
                <span>综合语音分析 - 全方位提升</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="text-green-500">✓</span>
                <span>岗位定制 - 针对性建议</span>
              </li>
            </ul>
          </div>
          <div className="bg-indigo-50 px-6 sm:px-8 py-3 sm:py-4 text-indigo-600 font-medium group-hover:bg-indigo-100 transition-colors">
            开始模拟 →
          </div>
        </Link>
      </div>

      {/* 特性介绍 */}
      <div className="text-center">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6 sm:mb-8">核心功能</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          <FeatureCard
            icon="🔍"
            title="ASR 语音识别"
            description="基于 MIMO 的高精度中文语音识别，准确转写你的表达"
          />
          <FeatureCard
            icon="📊"
            title="声学特征分析"
            description="使用 Librosa 分析语速、音调、停顿等多维度声学特征"
          />
          <FeatureCard
            icon="🧠"
            title="NLP 智能分析"
            description="自然语言处理技术，分析语气词、关键词和回答结构"
          />
        </div>
      </div>
    </div>
  )
}

function FeatureCard({ icon, title, description }: { icon: string; title: string; description: string }) {
  return (
    <div className="p-5 sm:p-6 bg-white rounded-xl shadow-sm card-hover">
      <div className="text-3xl mb-3">{icon}</div>
      <h3 className="font-bold text-gray-900 mb-2">{title}</h3>
      <p className="text-sm text-gray-600">{description}</p>
    </div>
  )
}
