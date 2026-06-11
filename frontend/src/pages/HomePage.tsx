import { Link } from 'react-router-dom'

export default function HomePage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          🎤 言之有物
        </h1>
        <p className="text-xl text-gray-600">
          AI 驱动的演讲与面试语音纠偏平台
        </p>
        <p className="text-gray-500 mt-2">
          通过语音识别、声学分析和自然语言处理，帮你提升表达能力
        </p>
      </div>

      {/* 模式选择卡片 */}
      <div className="grid md:grid-cols-2 gap-8">
        {/* 演讲练习 */}
        <Link
          to="/record/speech"
          className="group block bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden"
        >
          <div className="p-8">
            <div className="text-5xl mb-4">🎯</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2 group-hover:text-indigo-600 transition-colors">
              演讲练习
            </h2>
            <p className="text-gray-600 mb-4">
              练习演讲表达，获得专业的语音分析反馈
            </p>
            <ul className="text-sm text-gray-500 space-y-2">
              <li>✓ 语速分析 - 控制表达节奏</li>
              <li>✓ 停顿检测 - 优化表达流畅度</li>
              <li>✓ 语气词统计 - 减少口头禅</li>
              <li>✓ 音调分析 - 增强感染力</li>
              <li>✓ 自信度评估 - 提升演讲气场</li>
            </ul>
          </div>
          <div className="bg-indigo-50 px-8 py-4 text-indigo-600 font-medium group-hover:bg-indigo-100 transition-colors">
            开始练习 →
          </div>
        </Link>

        {/* 面试模拟 */}
        <Link
          to="/record/interview"
          className="group block bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden"
        >
          <div className="p-8">
            <div className="text-5xl mb-4">💼</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2 group-hover:text-indigo-600 transition-colors">
              面试模拟
            </h2>
            <p className="text-gray-600 mb-4">
              模拟面试场景，针对性提升面试表现
            </p>
            <ul className="text-sm text-gray-500 space-y-2">
              <li>✓ STAR 法则评估 - 结构化回答</li>
              <li>✓ 关键词命中 - 岗位匹配度</li>
              <li>✓ 回答结构分析 - 逻辑清晰度</li>
              <li>✓ 综合语音分析 - 全方位提升</li>
              <li>✓ 岗位定制 - 针对性建议</li>
            </ul>
          </div>
          <div className="bg-indigo-50 px-8 py-4 text-indigo-600 font-medium group-hover:bg-indigo-100 transition-colors">
            开始模拟 →
          </div>
        </Link>
      </div>

      {/* 特性介绍 */}
      <div className="mt-16 text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-8">核心功能</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="p-6 bg-white rounded-xl shadow-sm">
            <div className="text-3xl mb-3">🔍</div>
            <h3 className="font-bold text-gray-900 mb-2">ASR 语音识别</h3>
            <p className="text-sm text-gray-600">
              基于讯飞/百度的高精度中文语音识别，准确转写你的表达
            </p>
          </div>
          <div className="p-6 bg-white rounded-xl shadow-sm">
            <div className="text-3xl mb-3">📊</div>
            <h3 className="font-bold text-gray-900 mb-2">声学特征分析</h3>
            <p className="text-sm text-gray-600">
              使用 Librosa 分析语速、音调、停顿等多维度声学特征
            </p>
          </div>
          <div className="p-6 bg-white rounded-xl shadow-sm">
            <div className="text-3xl mb-3">🧠</div>
            <h3 className="font-bold text-gray-900 mb-2">NLP 智能分析</h3>
            <p className="text-sm text-gray-600">
              自然语言处理技术，分析语气词、关键词和回答结构
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
