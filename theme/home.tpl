
<section class="intro">
 <div class="wrap hero-frame">
   <div class="scene"><img src="/growth.webp" width="1536" height="1024" fetchpriority="high" alt=""></div>
   <div class="pitch">
    <div class="kicker"><span class="flag" aria-hidden="true"><i></i></span> Personal finance for India</div>
    <h1>Build wealth<br><span>smarter.</span></h1>
    <p>Simple guides and free calculators to help you save, invest and plan your financial future.</p>
    <div class="actions"><a class="action primary" href="#articles"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6c-3-2-6-2-10-2v15c4 0 7 0 10 2 3-2 6-2 10-2V4c-4 0-7 0-10 2Zm0 0v15"/></svg>Explore guides</a><a class="action secondary" href="#calculators"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="2" width="16" height="20" rx="3"/><path d="M8 7h8M8.5 11h.01M12 11h.01M15.5 11h.01M8.5 14.5h.01M12 14.5h.01M15.5 14.5v3.5M8.5 18h.01M12 18h.01"/></svg>Try calculators</a></div>
   </div>
 </div>
</section>
{{home-hero}}
<section id="categories" class="wrap band">
 <div class="section-head"><h2>Explore by category</h2><a href="/guides">View all {{count}} guides</a></div>
 {{topics}}
</section>
<section id="articles" class="wrap band">
 <div class="section-head"><h2>Featured guides</h2><a href="/guides">All guides</a></div>
 <div class="featured">
 <a class="guide" href="/articles/how-to-start-a-sip-in-india"><div class="cover pig"></div>
      <div class="guide-text"><div class="guide-meta"><b>Mutual Funds</b><span><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg> 6 min read</span></div><h3>How to start a SIP in India</h3></div></a>
 <a class="guide" href="/articles/50-30-20-budget-rule"><div class="cover wallet"></div>
      <div class="guide-text"><div class="guide-meta"><b>Personal Finance</b><span><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg> 5 min read</span></div><h3>The 50/30/20 rule for your monthly budget</h3></div></a>
 <a class="guide" href="/articles/old-tax-regime-vs-new-tax-regime"><div class="cover tax"></div>
      <div class="guide-text"><div class="guide-meta"><b>Tax Saving</b><span><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg> 4 min read</span></div><h3>Old vs new tax regime explained</h3></div></a>
 </div>
</section>
{{home-guides}}
<section id="calculators" class="calc-section"><div class="wrap">
  <div class="section-head"><h2>Finance calculators</h2></div>
  <div class="calc-tabs">
      <button class="calc-tab active" data-calc="sip">SIP</button>
      <button class="calc-tab" data-calc="emi">EMI</button>
      <button class="calc-tab" data-calc="fd">FD</button>
      <button class="calc-tab" data-calc="ci">Compound</button>
      <button class="calc-tab" data-calc="retire">Retirement</button>
      <button class="calc-tab" data-calc="tax">Tax Regime</button>
      <button class="calc-tab" data-calc="goal">Goal Planner</button>
    </div>

    <div class="calc-panel active" id="calc-sip"><div class="calc-inner"><div class="calc-inputs"><h3>SIP Calculator</h3><p class="calc-desc">Estimate growth with an investment at the start of each month.</p><div class="input-group"><label for="sip-amount">Monthly Investment (₹)</label><input type="range" id="sip-amount" min="500" max="100000" step="500" value="5000" oninput="calcSIP()"><span class="range-value" id="sip-amount-val">₹5,000</span></div><div class="input-group"><label for="sip-rate">Expected Annual Return (%)</label><input type="range" id="sip-rate" min="5" max="30" step="0.5" value="12" oninput="calcSIP()"><span class="range-value" id="sip-rate-val">12%</span></div><div class="input-group"><label for="sip-years">Investment Period (Years)</label><input type="range" id="sip-years" min="1" max="40" step="1" value="15" oninput="calcSIP()"><span class="range-value" id="sip-years-val">15 yrs</span></div></div><div class="calc-result" style="display:flex;flex-direction:column;align-items:center;justify-content:center"><div class="result-ring"><svg viewBox="0 0 120 120" class="donut"><circle cx="60" cy="60" r="50" class="donut-bg"/><circle cx="60" cy="60" r="50" class="donut-invested" id="donut-invested"/><circle cx="60" cy="60" r="50" class="donut-gain" id="donut-gain"/></svg><div class="ring-center"><span class="ring-label">Total Value</span><span class="ring-value" id="sip-total">₹25.1L</span></div></div><div class="result-breakdown"><div class="breakdown-row invested"><span>Invested</span><strong id="sip-invested">₹9.0L</strong></div><div class="breakdown-row gain"><span>Gains</span><strong id="sip-gains">₹16.1L</strong></div></div></div></div></div>
    <!-- EMI -->
    <div class="calc-panel" id="calc-emi"><div class="calc-inner"><div class="calc-inputs"><h3>EMI Calculator</h3><p class="calc-desc">Calculate your monthly loan repayment amount.</p><div class="input-group"><label for="emi-amount">Loan Amount (₹)</label><input type="range" id="emi-amount" min="50000" max="10000000" step="50000" value="500000" oninput="calcEMI()"><span class="range-value" id="emi-amount-val">₹5,00,000</span></div><div class="input-group"><label for="emi-rate">Annual Interest Rate (%)</label><input type="range" id="emi-rate" min="5" max="25" step="0.25" value="10" oninput="calcEMI()"><span class="range-value" id="emi-rate-val">10%</span></div><div class="input-group"><label for="emi-years">Loan Tenure (Years)</label><input type="range" id="emi-years" min="1" max="30" step="1" value="5" oninput="calcEMI()"><span class="range-value" id="emi-years-val">5 yrs</span></div></div><div class="calc-result"><div class="emi-result-box"><div class="emi-main"><span>Monthly EMI</span><strong id="emi-val">₹10,624</strong></div><div class="emi-breakdown"><div><span>Principal</span><b id="emi-principal">₹5,00,000</b></div><div><span>Total Interest</span><b id="emi-interest">₹1,37,480</b></div><div><span>Total Payment</span><b id="emi-total">₹6,37,480</b></div></div></div></div></div></div>
    <!-- FD -->
    <div class="calc-panel" id="calc-fd"><div class="calc-inner"><div class="calc-inputs"><h3>FD Calculator</h3><p class="calc-desc">Estimate maturity with quarterly compounding, before tax.</p><div class="input-group"><label for="fd-amount">Principal Amount (₹)</label><input type="range" id="fd-amount" min="1000" max="5000000" step="1000" value="100000" oninput="calcFD()"><span class="range-value" id="fd-amount-val">₹1,00,000</span></div><div class="input-group"><label for="fd-rate">Annual Interest Rate (%)</label><input type="range" id="fd-rate" min="4" max="10" step="0.25" value="7" oninput="calcFD()"><span class="range-value" id="fd-rate-val">7%</span></div><div class="input-group"><label for="fd-years">Tenure (Years)</label><input type="range" id="fd-years" min="1" max="20" step="1" value="5" oninput="calcFD()"><span class="range-value" id="fd-years-val">5 yrs</span></div></div><div class="calc-result"><div class="emi-result-box"><div class="emi-main"><span>Maturity Amount</span><strong id="fd-maturity">₹1,40,255</strong></div><div class="emi-breakdown"><div><span>Principal</span><b id="fd-principal">₹1,00,000</b></div><div><span>Interest Earned</span><b id="fd-interest">₹40,255</b></div></div></div></div></div></div>
    <!-- Compound -->
    <div class="calc-panel" id="calc-ci"><div class="calc-inner"><div class="calc-inputs"><h3>Compound Interest</h3><p class="calc-desc">Estimate growth with interest compounded once a year.</p><div class="input-group"><label for="ci-amount">Principal (₹)</label><input type="range" id="ci-amount" min="1000" max="1000000" step="1000" value="50000" oninput="calcCI()"><span class="range-value" id="ci-amount-val">₹50,000</span></div><div class="input-group"><label for="ci-rate">Annual Rate (%)</label><input type="range" id="ci-rate" min="4" max="30" step="0.5" value="12" oninput="calcCI()"><span class="range-value" id="ci-rate-val">12%</span></div><div class="input-group"><label for="ci-years">Years</label><input type="range" id="ci-years" min="1" max="40" step="1" value="10" oninput="calcCI()"><span class="range-value" id="ci-years-val">10 yrs</span></div></div><div class="calc-result"><div class="emi-result-box"><div class="emi-main"><span>Maturity Value</span><strong id="ci-total">₹1,55,292</strong></div><div class="emi-breakdown"><div><span>Principal</span><b id="ci-principal">₹50,000</b></div><div><span>Interest</span><b id="ci-interest">₹1,05,292</b></div></div></div></div></div></div>
    <!-- Retirement -->
    <div class="calc-panel" id="calc-retire"><div class="calc-inner"><div class="calc-inputs"><h3>Retirement Calculator</h3><p class="calc-desc">Assumes retirement at 60, 6% annual inflation, a 4% withdrawal rate and no existing savings.</p><div class="input-group"><label for="ret-age">Current Age</label><input type="range" id="ret-age" min="20" max="55" step="1" value="30" oninput="calcRetire()"><span class="range-value" id="ret-age-val">30 yrs</span></div><div class="input-group"><label for="ret-expense">Monthly Expenses (₹)</label><input type="range" id="ret-expense" min="10000" max="500000" step="5000" value="50000" oninput="calcRetire()"><span class="range-value" id="ret-expense-val">₹50,000</span></div><div class="input-group"><label for="ret-return">Expected Annual Return (%)</label><input type="range" id="ret-return" min="6" max="20" step="0.5" value="12" oninput="calcRetire()"><span class="range-value" id="ret-return-val">12%</span></div></div><div class="calc-result"><div class="emi-result-box"><div class="emi-main"><span>Corpus Needed</span><strong id="ret-corpus">₹6.0 Cr</strong></div><div class="emi-breakdown"><div><span>Years to Retire</span><b id="ret-years">30 yrs</b></div><div><span>Monthly SIP Needed</span><b id="ret-sip">₹7,200/mo</b></div></div></div></div></div></div>
    <!-- Tax -->
    <div class="calc-panel" id="calc-tax"><div class="calc-inner"><div class="calc-inputs"><h3>Old vs New Tax Regime</h3><p class="calc-desc">Compare your tax under both regimes for FY 2026-27.</p><div class="input-group"><label for="tax-income">Annual gross salary (₹)</label><input type="range" id="tax-income" min="300000" max="5000000" step="50000" value="1200000" oninput="calcTax()"><span class="range-value" id="tax-income-val">₹12,00,000</span></div><div class="input-group"><label for="tax-deductions">Eligible deductions, old regime (₹)</label><input type="range" id="tax-deductions" min="0" max="500000" step="10000" value="150000" oninput="calcTax()"><span class="range-value" id="tax-deductions-val">₹1,50,000</span></div><div class="input-group"><label for="tax-hra">Other old-regime exemptions (₹)</label><input type="range" id="tax-hra" min="0" max="500000" step="10000" value="0" oninput="calcTax()"><span class="range-value" id="tax-hra-val">₹0</span></div></div><div class="calc-result"><div class="tax-compare"><div class="tax-compare-row"><div class="tax-regime-card" id="tax-new-card"><span class="winner-badge" id="tax-new-badge" style="display:none">SAVES MORE</span><div class="regime-label">New Regime</div><div class="regime-amount" id="tax-new-amount">₹0</div><div class="regime-sub">tax payable</div></div><div class="tax-regime-card" id="tax-old-card"><span class="winner-badge" id="tax-old-badge" style="display:none">SAVES MORE</span><div class="regime-label">Old Regime</div><div class="regime-amount" id="tax-old-amount">₹0</div><div class="regime-sub">tax payable</div></div></div><div class="tax-verdict" id="tax-verdict">Adjust the sliders to see your comparison.</div><div class="tax-disclaimer-note">Salary only, for resident individuals under 60. Includes standard deduction, applicable rebate, marginal relief and 4% cess. Enter eligible amounts after limits, excluding the standard deduction. <a href="https://www.indiabudget.gov.in/doc/memo.pdf#page=9" target="_blank" rel="noopener">Tax slabs</a></div></div></div></div></div>
    <!-- Goal Planner -->
    <div class="calc-panel" id="calc-goal"><div class="calc-inner"><div class="calc-inputs"><h3>Goal Planner</h3><p class="calc-desc">Find the monthly SIP needed to hit any savings goal.</p><div class="goal-preset-row"><button class="goal-preset-btn active" data-amount="1000000" data-years="5" onclick="setGoalPreset(this)"> Home deposit</button><button class="goal-preset-btn" data-amount="2500000" data-years="15" onclick="setGoalPreset(this)"> Education</button><button class="goal-preset-btn" data-amount="800000" data-years="3" onclick="setGoalPreset(this)"> Wedding</button><button class="goal-preset-btn" data-amount="500000" data-years="2" onclick="setGoalPreset(this)"> Vacation</button></div><div class="input-group"><label for="goal-amount">Goal Amount (₹)</label><input type="range" id="goal-amount" min="50000" max="20000000" step="50000" value="1000000" oninput="calcGoal()"><span class="range-value" id="goal-amount-val">₹10,00,000</span></div><div class="input-group"><label for="goal-years">Time to Achieve (Years)</label><input type="range" id="goal-years" min="1" max="30" step="1" value="5" oninput="calcGoal()"><span class="range-value" id="goal-years-val">5 yrs</span></div><div class="input-group"><label for="goal-rate">Expected Annual Return (%)</label><input type="range" id="goal-rate" min="4" max="20" step="0.5" value="12" oninput="calcGoal()"><span class="range-value" id="goal-rate-val">12%</span></div></div><div class="calc-result"><div class="goal-result-box"><div class="goal-sip-label">Monthly SIP Needed</div><div class="goal-sip-amount" id="goal-sip">₹0</div><div class="goal-sip-sub">to reach your goal</div><div class="goal-breakdown"><div><span>Total You'll Invest</span><b id="goal-invested">₹0</b></div><div><span>Growth from Returns</span><b id="goal-gains">₹0</b></div><div><span>Goal Amount</span><b id="goal-target">₹0</b></div></div></div></div></div></div>

  <p class="footnote">Estimates assume constant rates. Actual results can vary. These tools are for education only.</p>
</div></section>
{{home-calculators}}
<section id="quiz" class="quiz-area wrap">
 <div><span class="eyeline">Investor quiz</span><h2>What kind of investor are you?</h2><p>Answer five questions about your goals, habits and comfort with risk. Get a reading list based on your answers.</p></div>
 <div class="quiz-card" aria-live="polite">
 <div id="quiz-intro-view"><svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="13" r="9"/><circle cx="11" cy="13" r="5"/><path d="M11 13 21 3m0 0h-3l-1 4 4-1z"/></svg><h3>Discover your investing style</h3><button class="action primary" onclick="quizStart()">Start quiz</button></div>
 <div id="quiz-question-view" style="display:none"><div class="quiz-progress" id="quiz-progress"></div><div class="quiz-question" id="quiz-question-text"></div><div class="quiz-options" id="quiz-options"></div></div>
      <div id="quiz-result-view" class="quiz-result" style="display:none"><div class="quiz-result-icon" id="quiz-result-icon"></div><div class="quiz-result-label">Your Investing Style</div><h3 class="quiz-result-title" id="quiz-result-title"></h3><p class="quiz-result-desc" id="quiz-result-desc"></p><div class="quiz-result-links" id="quiz-result-links"></div><button class="quiz-retry-btn" onclick="quizStart()">Retake Quiz</button><p class="quiz-disclaimer">A lighthearted self-reflection tool, not financial advice. Consult a SEBI-registered advisor for personalized guidance.</p></div>
    </div>
</section>
<section id="contact"><div class="wrap contact-wrap">
 <div><span class="eyeline">Contact</span><h2>Get in touch</h2><p>Suggest a guide, flag a correction or share feedback on a calculator.</p><a class="email" href="mailto:financehubindia2026@gmail.com"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m2 6 10 7L22 6"/></svg>financehubindia2026@gmail.com</a><p class="footnote">Please keep sensitive financial details out of your message.</p></div>
 <div><form id="contact-form">
      <div class="input-group">
        <label for="contact-name">Full Name *</label>
        <input type="text" id="contact-name" autocomplete="name" placeholder="Your name" required />
      </div>
      <div class="input-group">
        <label for="contact-email">Email Address *</label>
        <input type="email" id="contact-email" autocomplete="email" placeholder="you@email.com" required />
      </div>
      <div class="input-group">
        <label for="contact-subject">Subject *</label>
        <select id="contact-subject" required>
          <option value="">Select a topic</option>
          <option>Article / Topic Request</option>
          <option>Calculator Feedback</option>
          <option>Advertising / Sponsorship</option>
          <option>Partnership / Collaboration</option>
          <option>Report an Error</option>
          <option>General Enquiry</option>
        </select>
      </div>
      <div class="input-group">
        <label for="contact-message">Your Message *</label>
        <textarea id="contact-message" placeholder="Tell us what's on your mind…" required></textarea>
      </div>
      <div class="input-group consent">
  <input type="checkbox" id="contact-consent" required />
  <label for="contact-consent">
    I agree to the <a href="/privacy-policy" target="_blank" rel="noopener noreferrer">Privacy Policy</a> and consent to FinanceHub India processing my information to respond to this message.
  </label>
</div>
      <button type="submit" id="submit-btn" class="btn btn-primary">Send message</button></form><p role="status" id="send-status"></p></div>
</div></section>
