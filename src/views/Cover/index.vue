<<template>
  <div class="cover-page">
    <!-- 背景动效 -->
    <div class="bg-effects">
      <div class="glow-orb orb-1"></div>
      <div class="glow-orb orb-2"></div>
      <div class="grid-pattern"></div>
    </div>

    <!-- 顶部导航 -->
    <header class="cover-header">
      <div class="logo">
        <el-icon :size="32" color="#165dff"><DocumentChecked /></el-icon>
        <span class="logo-text">标书生成系统</span>
      </div>
      <nav class="header-nav">
        <a href="#features">功能特性</a>
        <a href="#ai-engine">AI 引擎</a>
        <a href="#workflow">工作流程</a>
      </nav>
      <div class="header-actions">
        <el-button text class="login-btn" @click="goLogin">登录</el-button>
        <el-button type="primary" class="start-btn" @click="goHome">立即开始</el-button>
      </div>
    </header>

    <!-- 主视觉区 -->
    <section class="hero-section">
      <div class="hero-content">
        <div class="version-badge">
          <el-tag type="primary" effect="dark" round size="large">
            <el-icon><Cpu /></el-icon>
            BID Engine 3.0
          </el-tag>
        </div>
        
        <h1 class="hero-title">
          中标，从未如此<br>
          <span class="gradient-text">简单而优雅</span>
        </h1>
        
        <p class="hero-desc">
          标书生成系统不止于文档编辑，更是您的智能投标决策引擎<br>
          自动拆解招标要求、规避废标风险、交付高质方案
        </p>

        <!-- 核心数据指标 -->
        <div class="metrics-bar">
          <div class="metric-item">
            <div class="metric-ring">
              <svg viewBox="0 0 100 100">
                <circle class="ring-bg" cx="50" cy="50" r="45"/>
                <circle class="ring-fill" cx="50" cy="50" r="45" 
                  stroke-dasharray="283" stroke-dashoffset="0"/>
              </svg>
              <div class="metric-value">100<span>%</span></div>
            </div>
            <div class="metric-label">资质符合度</div>
          </div>
          
          <div class="metric-item">
            <div class="metric-ring">
              <svg viewBox="0 0 100 100">
                <circle class="ring-bg" cx="50" cy="50" r="45"/>
                <circle class="ring-fill" cx="50" cy="50" r="45" 
                  stroke-dasharray="283" stroke-dashoffset="85"/>
              </svg>
              <div class="metric-value">12<span>项</span></div>
            </div>
            <div class="metric-label">控标点识别</div>
          </div>
          
          <div class="metric-item">
            <div class="metric-ring">
              <svg viewBox="0 0 100 100">
                <circle class="ring-bg" cx="50" cy="50" r="45"/>
                <circle class="ring-fill warning" cx="50" cy="50" r="45" 
                  stroke-dasharray="283" stroke-dashoffset="140"/>
              </svg>
              <div class="metric-value">85<span>%</span></div>
            </div>
            <div class="metric-label">标书生成进度</div>
          </div>
        </div>

        <!-- AI 对话演示 -->
        <div class="ai-demo">
          <div class="chat-bubble ai-bubble">
            <div class="bubble-avatar">
              <el-icon :size="20" color="#165dff"><ChatDotRound /></el-icon>
            </div>
            <div class="bubble-content">
              <p>您好，我是标书助手，已为您自动撰写"技术实施方案"章节</p>
              <div class="bubble-actions">
                <el-tag size="small" effect="plain" round>技术方案</el-tag>
                <el-tag size="small" effect="plain" round>商务报价</el-tag>
              </div>
            </div>
          </div>
          
          <div class="chat-bubble user-bubble">
            <div class="bubble-content">
              <p>请着重强调我们在"数据安全"方面的优势</p>
            </div>
            <div class="bubble-avatar">
              <el-avatar :size="32" :icon="UserFilled" />
            </div>
          </div>
          
          <div class="chat-bubble ai-bubble typing">
            <div class="bubble-avatar">
              <el-icon :size="20" color="#165dff"><ChatDotRound /></el-icon>
            </div>
            <div class="bubble-content">
              <div class="typing-indicator">
                <span></span><span></span><span></span>
              </div>
            </div>
          </div>
        </div>

        <!-- CTA 按钮 -->
        <div class="hero-cta">
          <el-button type="primary" size="large" class="cta-primary" @click="goHome">
            <el-icon><Document /></el-icon>
            开始生成标书
          </el-button>
          <el-button size="large" class="cta-secondary" @click="goRfp">
            <el-icon><Reading /></el-icon>
            智能解析招标
          </el-button>
        </div>
      </div>

      <!-- 右侧视觉 - 修复重叠 -->
      <div class="hero-visual">
        <!-- 主编辑器卡片 -->
        <div class="visual-card main-card">
          <div class="card-header">
            <div class="window-dots">
              <span class="dot red"></span>
              <span class="dot yellow"></span>
              <span class="dot green"></span>
            </div>
            <span class="card-title">BID Document Editor</span>
          </div>
          <div class="card-body">
            <div class="doc-preview">
              <div class="doc-line title-line"></div>
              <div class="doc-line"></div>
              <div class="doc-line"></div>
              <div class="doc-line short"></div>
              <div class="doc-section"></div>
              <div class="doc-line"></div>
              <div class="doc-line"></div>
            </div>
            <div class="floating-tag tag-1">
              <el-icon><CircleCheck /></el-icon>
              资质自检通过
            </div>
            <div class="floating-tag tag-2">
              <el-icon><Warning /></el-icon>
              2项风险提示
            </div>
          </div>
        </div>

        <!-- 统计卡片列 -->
        <div class="stats-float">
          <div class="visual-card stat-card">
            <div class="mini-stat">
              <div class="mini-icon" style="background: #e8f3ff">
                <el-icon color="#165dff"><Document /></el-icon>
              </div>
              <div>
                <div class="mini-value">156</div>
                <div class="mini-label">已生成标书</div>
              </div>
            </div>
          </div>
          <div class="visual-card stat-card">
            <div class="mini-stat">
              <div class="mini-icon" style="background: #fff7e8">
                <el-icon color="#ff7d00"><Timer /></el-icon>
              </div>
              <div>
                <div class="mini-value">3.2h</div>
                <div class="mini-label">平均耗时</div>
              </div>
            </div>
          </div>
          <div class="visual-card stat-card">
            <div class="mini-stat">
              <div class="mini-icon" style="background: #e8ffea">
                <el-icon color="#00b42a"><TrendCharts /></el-icon>
              </div>
              <div>
                <div class="mini-value">94%</div>
                <div class="mini-label">中标率提升</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 功能特性区 -->
    <section id="features" class="features-section">
      <h2 class="section-title">
        像资深专家一样<br>
        <span class="gradient-text">审视每一份文件</span>
      </h2>
      <p class="section-desc">
        不要让细微的疏忽毁掉整个团队的努力。AI 引擎 3 分钟通读百页招标文件，<<br>
        精准定位评分标准、废标雷点和隐藏条款。
      </p>

      <div class="features-grid">
        <div class="feature-card">
          <div class="feature-icon" style="background: linear-gradient(135deg, #165dff, #4e8aff)">
            <el-icon :size="28" color="#fff"><DocumentChecked /></el-icon>
          </div>
          <h3>自动提炼关键要点</h3>
          <p>智能识别招标文件中的资质要求、评分标准、时间节点等核心信息</p>
        </div>
        
        <div class="feature-card">
          <div class="feature-icon" style="background: linear-gradient(135deg, #ff7d00, #ffc72c)">
            <el-icon :size="28" color="#fff"><Warning /></el-icon>
          </div>
          <h3>资质要求合规自检</h3>
          <p>自动比对企业资质库，提前预警资质缺失、证书过期等风险</p>
        </div>
        
        <div class="feature-card">
          <div class="feature-icon" style="background: linear-gradient(135deg, #00b42a, #4cd7a7)">
            <el-icon :size="28" color="#fff"><DataLine /></el-icon>
          </div>
          <h3>历史标书数据对比</h3>
          <p>复用历史中标方案，智能推荐最优撰写策略和表述方式</p>
        </div>
      </div>
    </section>

    <!-- AI 引擎区 -->
    <section id="ai-engine" class="ai-engine-section">
      <div class="engine-content">
        <h2 class="section-title">
          从空白文档<br>
          <span class="gradient-text">到完美标书</span>
        </h2>
        <p class="section-desc">
          基于企业自有知识库，一键填充常用投标资质证件、产品参数、合同文件，<<br>
          智能复用历史项目案例、优秀中标经验，生成全套标书方案。
        </p>
        
        <div class="engine-showcase">
          <div class="showcase-item">
            <div class="showcase-img">
              <div class="mock-panel">
                <div class="panel-header">标书生成</div>
                <div class="panel-body">
                  <div class="mock-btn primary">精简版</div>
                  <div class="mock-btn">满血版</div>
                </div>
              </div>
            </div>
            <p>多版本生成策略</p>
          </div>
          
          <div class="showcase-item">
            <div class="showcase-img">
              <div class="mock-panel">
                <div class="panel-header">自有库</div>
                <div class="panel-body">
                  <div class="mock-btn primary">资质库</div>
                  <div class="mock-btn primary">业绩库</div>
                </div>
              </div>
            </div>
            <p>企业知识库管理</p>
          </div>
          
          <div class="showcase-item">
            <div class="showcase-img">
              <div class="mock-panel">
                <div class="panel-header">文件格式</div>
                <div class="panel-body">
                  <div class="mock-row">页边距</div>
                  <div class="mock-row">一级标题设置</div>
                  <div class="mock-row">二级标题设置</div>
                </div>
              </div>
            </div>
            <p>智能排版格式化</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 工作流程 -->
    <section id="workflow" class="workflow-section">
      <h2 class="section-title">三步生成专业标书</h2>
      
      <div class="workflow-steps">
        <div class="step-item">
          <div class="step-num">01</div>
          <div class="step-icon" style="background: #e8f3ff">
            <el-icon :size="24" color="#165dff"><Upload /></el-icon>
          </div>
          <h3>上传招标文件</h3>
          <p>支持 PDF、Word 格式，AI 自动解析关键信息</p>
        </div>
        
        <div class="step-arrow">
          <el-icon :size="32" color="#165dff"><ArrowRight /></el-icon>
        </div>
        
        <div class="step-item">
          <div class="step-num">02</div>
          <div class="step-icon" style="background: #fff7e8">
            <el-icon :size="24" color="#ff7d00"><Cpu /></el-icon>
          </div>
          <h3>AI 智能生成</h3>
          <p>自动撰写技术方案、商务报价、资质文件</p>
        </div>
        
        <div class="step-arrow">
          <el-icon :size="32" color="#165dff"><ArrowRight /></el-icon>
        </div>
        
        <div class="step-item">
          <div class="step-num">03</div>
          <div class="step-icon" style="background: #e8ffea">
            <el-icon :size="24" color="#00b42a"><CircleCheck /></el-icon>
          </div>
          <h3>审核导出</h3>
          <p>风险检查、格式排版、一键导出 Word/PDF</p>
        </div>
      </div>
    </section>

    <!-- 底部 CTA -->
    <section class="bottom-cta">
      <h2>准备好提升中标率了吗？</h2>
      <p>立即体验 AI 驱动的标书生成系统</p>
      <el-button type="primary" size="large" class="cta-primary" @click="goHome">
        免费开始使用
        <el-icon class="btn-arrow"><ArrowRight /></el-icon>
      </el-button>
    </section>

    <!-- 页脚 -->
    <footer class="cover-footer">
      <p>标书生成系统 · AI 智能投标助手</p>
    </footer>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import {
  DocumentChecked,
  Cpu,
  ChatDotRound,
  UserFilled,
  Document,
  Reading,
  CircleCheck,
  Warning,
  Timer,
  TrendCharts,
  DataLine,
  Upload,
  ArrowRight
} from '@element-plus/icons-vue'

const router = useRouter()

const goLogin = () => router.push('/login')
const goHome = () => router.push('/home')
const goRfp = () => router.push('/rfp')
</script>

<style scoped>
.cover-page {
  min-height: 100vh;
  background: #0a0e1a;
  color: #fff;
  position: relative;
  overflow-x: hidden;
}

/* ========== 背景动效 ========== */
.bg-effects {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
}

.glow-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(120px);
  opacity: 0.4;
}

.orb-1 {
  width: 600px;
  height: 600px;
  background: radial-gradient(circle, #165dff, transparent 70%);
  top: -200px;
  right: -100px;
}

.orb-2 {
  width: 400px;
  height: 400px;
  background: radial-gradient(circle, #4e8aff, transparent 70%);
  bottom: 10%;
  left: -100px;
}

.grid-pattern {
  position: absolute;
  inset: 0;
  background-image: 
    linear-gradient(rgba(22, 93, 255, 0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(22, 93, 255, 0.03) 1px, transparent 1px);
  background-size: 50px 50px;
}

/* ========== 顶部导航 ========== */
.cover-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 60px;
  background: rgba(10, 14, 26, 0.85);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo-text {
  font-size: 20px;
  font-weight: 700;
  color: #fff;
  letter-spacing: 1px;
}

.header-nav {
  display: flex;
  gap: 40px;
}

.header-nav a {
  color: rgba(255, 255, 255, 0.6);
  text-decoration: none;
  font-size: 14px;
  transition: color 0.3s;
}

.header-nav a:hover {
  color: #fff;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.login-btn {
  color: rgba(255, 255, 255, 0.8) !important;
}

.start-btn {
  background: linear-gradient(135deg, #165dff, #4e8aff);
  border: none;
}

/* ========== 主视觉区 ========== */
.hero-section {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 140px 60px 120px;
  max-width: 1400px;
  margin: 0 auto;
  gap: 60px;
}

.hero-content {
  flex: 1;
  max-width: 640px;
}

.version-badge {
  margin-bottom: 24px;
}

.version-badge :deep(.el-tag) {
  background: rgba(22, 93, 255, 0.15);
  border: 1px solid rgba(22, 93, 255, 0.3);
  color: #4e8aff;
  font-size: 13px;
  padding: 8px 16px;
}

.hero-title {
  font-size: 52px;
  font-weight: 700;
  line-height: 1.2;
  margin: 0 0 20px;
  color: #fff;
}

.gradient-text {
  background: linear-gradient(135deg, #165dff, #4e8aff, #00d4aa);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hero-desc {
  font-size: 16px;
  line-height: 1.8;
  color: rgba(255, 255, 255, 0.5);
  margin-bottom: 40px;
}

/* 数据指标 */
.metrics-bar {
  display: flex;
  gap: 40px;
  margin-bottom: 40px;
}

.metric-item {
  text-align: center;
}

.metric-ring {
  position: relative;
  width: 90px;
  height: 90px;
  margin: 0 auto 12px;
}

.metric-ring svg {
  transform: rotate(-90deg);
  width: 100%;
  height: 100%;
}

.ring-bg {
  fill: none;
  stroke: rgba(255, 255, 255, 0.08);
  stroke-width: 6;
}

.ring-fill {
  fill: none;
  stroke: #165dff;
  stroke-width: 6;
  stroke-linecap: round;
  transition: stroke-dashoffset 1s ease;
}

.ring-fill.warning {
  stroke: #ff7d00;
}

.metric-value {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  font-weight: 700;
  color: #fff;
}

.metric-value span {
  font-size: 12px;
  font-weight: 400;
  margin-left: 2px;
}

.metric-label {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.4);
}

/* AI 对话演示 */
.ai-demo {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 32px;
}

.chat-bubble {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
  animation: fadeInUp 0.6s ease forwards;
  opacity: 0;
}

.chat-bubble:nth-child(2) {
  animation-delay: 0.3s;
}

.chat-bubble:nth-child(3) {
  animation-delay: 0.6s;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.ai-bubble {
  justify-content: flex-start;
}

.user-bubble {
  justify-content: flex-end;
}

.bubble-avatar {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: rgba(22, 93, 255, 0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.user-bubble .bubble-avatar {
  background: rgba(255, 255, 255, 0.1);
}

.bubble-content {
  background: rgba(255, 255, 255, 0.06);
  border-radius: 12px;
  padding: 12px 16px;
  max-width: 400px;
}

.bubble-content p {
  margin: 0;
  font-size: 14px;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.85);
}

.bubble-actions {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}

.typing-indicator {
  display: flex;
  gap: 4px;
  padding: 4px 0;
}

.typing-indicator span {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #165dff;
  animation: typing 1.4s infinite;
}

.typing-indicator span:nth-child(2) {
  animation-delay: 0.2s;
}

.typing-indicator span:nth-child(3) {
  animation-delay: 0.4s;
}

@keyframes typing {
  0%, 60%, 100% {
    transform: translateY(0);
    opacity: 0.4;
  }
  30% {
    transform: translateY(-4px);
    opacity: 1;
  }
}

/* CTA 按钮 */
.hero-cta {
  display: flex;
  gap: 16px;
}

.cta-primary {
  background: linear-gradient(135deg, #165dff, #4e8aff);
  border: none;
  padding: 14px 32px;
  font-size: 16px;
}

.cta-primary :deep(.el-icon) {
  margin-right: 8px;
}

.cta-secondary {
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: #fff;
  padding: 14px 32px;
  font-size: 16px;
}

.cta-secondary:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
}

/* ========== 右侧视觉 - 修复重叠 ========== */
.hero-visual {
  position: relative;
  width: 520px;
  height: 480px;
  flex-shrink: 0;
  display: flex;
  gap: 20px;
}

.visual-card {
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 16px;
  backdrop-filter: blur(10px);
}

/* 主编辑器卡片 */
.main-card {
  width: 320px;
  height: 380px;
  flex-shrink: 0;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 18px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.window-dots {
  display: flex;
  gap: 6px;
}

.dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.dot.red { background: #ff5f57; }
.dot.yellow { background: #febc2e; }
.dot.green { background: #28c840; }

.card-title {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.4);
}

.card-body {
  padding: 16px;
  position: relative;
  height: calc(100% - 50px);
}

.doc-preview {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.doc-line {
  height: 8px;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 4px;
  width: 100%;
}

.doc-line.title-line {
  height: 14px;
  width: 60%;
  background: rgba(22, 93, 255, 0.3);
  margin-bottom: 8px;
}

.doc-line.short {
  width: 40%;
}

.doc-section {
  height: 50px;
  background: rgba(22, 93, 255, 0.08);
  border-radius: 8px;
  margin: 8px 0;
  border: 1px dashed rgba(22, 93, 255, 0.2);
}

/* 浮动标签 */
.floating-tag {
  position: absolute;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border-radius: 8px;
  font-size: 12px;
  backdrop-filter: blur(10px);
  animation: float 3s ease-in-out infinite;
  white-space: nowrap;
}

.tag-1 {
  bottom: 50px;
  right: -30px;
  background: rgba(0, 180, 42, 0.15);
  border: 1px solid rgba(0, 180, 42, 0.3);
  color: #4cd7a7;
}

.tag-2 {
  bottom: 12px;
  right: 20px;
  background: rgba(255, 125, 0, 0.15);
  border: 1px solid rgba(255, 125, 0, 0.3);
  color: #ffc72c;
  animation-delay: 1.5s;
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-6px); }
}

/* 统计卡片列 */
.stats-float {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-top: 40px;
}

.stat-card {
  width: 160px;
  padding: 16px;
}

.mini-stat {
  display: flex;
  align-items: center;
  gap: 12px;
}

.mini-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.mini-value {
  font-size: 18px;
  font-weight: 700;
  color: #fff;
}

.mini-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.4);
}

/* ========== 功能特性区 ========== */
.features-section {
  position: relative;
  z-index: 1;
  padding: 100px 60px;
  text-align: center;
}

.section-title {
  font-size: 40px;
  font-weight: 700;
  line-height: 1.3;
  margin: 0 0 20px;
  color: #fff;
}

.section-desc {
  font-size: 16px;
  line-height: 1.8;
  color: rgba(255, 255, 255, 0.4);
  margin-bottom: 60px;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 30px;
  max-width: 1100px;
  margin: 0 auto;
}

.feature-card {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 20px;
  padding: 40px 30px;
  text-align: left;
  transition: all 0.3s ease;
}

.feature-card:hover {
  transform: translateY(-8px);
  background: rgba(255, 255, 255, 0.05);
  border-color: rgba(22, 93, 255, 0.2);
}

.feature-icon {
  width: 56px;
  height: 56px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24px;
}

.feature-card h3 {
  font-size: 20px;
  font-weight: 600;
  color: #fff;
  margin: 0 0 12px;
}

.feature-card p {
  font-size: 14px;
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.4);
  margin: 0;
}

/* ========== AI 引擎区 ========== */
.ai-engine-section {
  position: relative;
  z-index: 1;
  padding: 100px 60px;
  background: linear-gradient(180deg, transparent, rgba(22, 93, 255, 0.03), transparent);
}

.engine-content {
  max-width: 1100px;
  margin: 0 auto;
  text-align: center;
}

.engine-showcase {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 30px;
  margin-top: 60px;
}

.showcase-item {
  text-align: center;
}

.showcase-img {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 16px;
  padding: 30px;
  margin-bottom: 16px;
  transition: all 0.3s;
}

.showcase-img:hover {
  transform: translateY(-4px);
  border-color: rgba(22, 93, 255, 0.3);
}

.mock-panel {
  background: rgba(0, 0, 0, 0.2);
  border-radius: 10px;
  padding: 16px;
  text-align: left;
}

.panel-header {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.4);
  margin-bottom: 12px;
  padding-left: 8px;
  border-left: 2px solid #165dff;
}

.panel-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.mock-btn {
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.6);
  background: rgba(255, 255, 255, 0.05);
  text-align: center;
}

.mock-btn.primary {
  background: rgba(22, 93, 255, 0.2);
  color: #4e8aff;
}

.mock-row {
  padding: 8px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.4);
  background: rgba(255, 255, 255, 0.03);
  border-radius: 4px;
}

.showcase-item > p {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.5);
}

/* ========== 工作流程 ========== */
.workflow-section {
  position: relative;
  z-index: 1;
  padding: 100px 60px;
  text-align: center;
}

.workflow-steps {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
  margin-top: 60px;
  max-width: 1000px;
  margin-left: auto;
  margin-right: auto;
}

.step-item {
  flex: 1;
  max-width: 280px;
  text-align: center;
}

.step-num {
  font-size: 48px;
  font-weight: 700;
  color: rgba(22, 93, 255, 0.15);
  line-height: 1;
  margin-bottom: 16px;
}

.step-icon {
  width: 64px;
  height: 64px;
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px;
}

.step-item h3 {
  font-size: 20px;
  font-weight: 600;
  color: #fff;
  margin: 0 0 12px;
}

.step-item p {
  font-size: 14px;
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.4);
  margin: 0;
}

.step-arrow {
  flex-shrink: 0;
  opacity: 0.3;
}

/* ========== 底部 CTA ========== */
.bottom-cta {
  position: relative;
  z-index: 1;
  padding: 100px 60px;
  text-align: center;
  background: linear-gradient(180deg, transparent, rgba(22, 93, 255, 0.05));
}

.bottom-cta h2 {
  font-size: 36px;
  font-weight: 700;
  color: #fff;
  margin: 0 0 16px;
}

.bottom-cta p {
  font-size: 16px;
  color: rgba(255, 255, 255, 0.4);
  margin-bottom: 40px;
}

.bottom-cta .cta-primary {
  padding: 16px 40px;
  font-size: 18px;
}

.btn-arrow {
  margin-left: 8px;
  transition: transform 0.3s;
}

.cta-primary:hover .btn-arrow {
  transform: translateX(4px);
}

/* ========== 页脚 ========== */
.cover-footer {
  position: relative;
  z-index: 1;
  padding: 40px 60px;
  text-align: center;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
}

.cover-footer p {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.2);
  margin: 0;
}

/* ========== 响应式 ========== */
@media (max-width: 1024px) {
  .hero-section {
    flex-direction: column;
    text-align: center;
  }
  
  .hero-visual {
    display: none;
  }
  
  .metrics-bar {
    justify-content: center;
  }
  
  .ai-demo {
    max-width: 500px;
    margin: 0 auto 32px;
  }
  
  .hero-cta {
    justify-content: center;
  }
  
  .features-grid,
  .engine-showcase {
    grid-template-columns: 1fr;
  }
  
  .workflow-steps {
    flex-direction: column;
  }
  
  .step-arrow {
    transform: rotate(90deg);
  }
}

@media (max-width: 768px) {
  .cover-header {
    padding: 16px 20px;
  }
  
  .header-nav {
    display: none;
  }
  
  .hero-section,
  .features-section,
  .ai-engine-section,
  .workflow-section,
  .bottom-cta {
    padding: 60px 20px;
  }
  
  .hero-title {
    font-size: 32px;
  }
  
  .section-title {
    font-size: 28px;
  }
}
</style>