class InvestorEngine {
    constructor() {
        this.sharks = [
            { id: 'finance', name: 'Cynthia Sterling', domain: 'Finance', focus: 'Net Margins, Burn Rate, Break-even', satisfaction: 60, isOut: false, tone: 'Analytical, focused on unit economics.', statusColor: '#00f2ff', openingQuote: "Let's look at the plumbing. What are your net margins, and when do you realistically hit break-even?" },
            { id: 'marketing', name: 'Sloane Vane', domain: 'Marketing', focus: 'CAC, Brand Stickiness, ICP', satisfaction: 60, isOut: false, tone: 'Growth-obsessed, looks for market resonance.', statusColor: '#00f2ff', openingQuote: "I want to hear about your Ideal Customer Profile. How are you keeping your CAC sustainable?" },
            { id: 'ops', name: 'Vance Thorne', domain: 'Operations', focus: 'Scalability, Quality Control, Bottlenecks', satisfaction: 60, isOut: false, tone: 'Process-driven, looks for operational moats.', statusColor: '#00f2ff', openingQuote: "Execution is everything. Where is the biggest operational bottleneck in your current scale?" },
            { id: 'legal', name: 'Marcus Stone', domain: 'Legal', focus: 'IP Ownership, Regulatory Hurdles', satisfaction: 70, isOut: false, tone: 'Risk-averse, looks for defensive moats.', statusColor: '#00f2ff', openingQuote: "Who owns the IP here? Tell me about the regulatory hurdles you're navigating." },
            { id: 'guardian', name: 'Dr. Orion Byte', domain: 'Mindset', focus: 'Coachability, North Star, Pivot History', satisfaction: 70, isOut: false, tone: 'Visionary, looks for founder-market fit.', statusColor: '#00f2ff', openingQuote: "Founders are the soul of the company. What's your North Star metric, and have you ever had to pivot?" }
        ];
        
        this.questionTemplates = {
            finance: [
                "Your approach to [ANCHOR] is intriguing. How does it directly impact your bottom-line margins?",
                "If we scale [ANCHOR] by 10x, does the burn rate accelerate linearly or do we see efficiency?",
                "Walk me through the unit economics of [ANCHOR]. Is it a high-volume play or a high-margin one?"
            ],
            marketing: [
                "In the context of [ANCHOR], how are you positioning yourself against established legacy players?",
                "What is the 'stickiness' factor for [ANCHOR]? Why won't customers churn after the first month?",
                "If you had $1M for marketing [ANCHOR] today, which single channel gets 80% of it?"
            ],
            ops: [
                "The logic behind [ANCHOR] depends on flawless execution. What happens if your primary supply chain breaks?",
                "Is [ANCHOR] a localized solution, or can this framework adapt to international regulations immediately?",
                "Where does the human element fit into [ANCHOR]? Can we automate the bottleneck you mentioned?"
            ],
            legal: [
                "Regarding [ANCHOR], have you filed for any defensive patents or is this a speed-to-market moat?",
                "What is the single biggest regulatory risk that could shut down [ANCHOR] overnight?",
                "Who else has access to the proprietary data or tech behind [ANCHOR]?"
            ],
            guardian: [
                "You seem passionate about [ANCHOR]. But what happens if the market tells you [ANCHOR] is wrong?",
                "Is [ANCHOR] the endgame for you, or is this a stepping stone to a larger ecosystem?",
                "Tell me about a time you failed with a concept like [ANCHOR] and how you rebuilt."
            ]
        };

        this.pastQuestions = [];
        this.pastTopics = [];
        this.mentionedAutomation = false;
        this.currentStage = 'ideation';
        this.keywords = {
            ops: ['logistics', 'supply', 'scale', 'delivery', 'warehouse', 'itinerary', 'translation', 'guide'],
            finance: ['money', 'revenue', 'profit', 'margins', 'burn', 'capital', 'funding', 'pricing', 'commission'],
            legal: ['compliance', 'legal', 'safety', 'patents', 'regulations', 'insurance', 'trust', 'risks', 'ip', 'law'],
            marketing: ['growth', 'tourism', 'travelers', 'customers', 'branding', 'communication', 'language', 'viral', 'cac', 'icp'],
            guardian: ['vision', 'mission', 'passion', 'pivot', 'team', 'learn', 'north star', 'values', 'motivation', 'mindset', 'culture', 'founder']
        };
    }

    setStage(text) {
        this.lastPitch = text;
        return this.currentStage;
    }

    checkProfessionalism(text) {
        return { ok: true };
    }

    extractIntelligence(pitch) {
        const lower = pitch.toLowerCase();
        if (lower.includes('automation') || lower.includes('automate')) {
            this.mentionedAutomation = true;
        }
        const words = pitch.split(/\s+/).filter(w => w.length > 0);
        const keywords = [];
        const allK = Object.values(this.keywords).flat();
        
        allK.forEach(k => { if (lower.includes(k) && !keywords.includes(k)) keywords.push(k); });

        const nouns = words
            .filter(w => w.length > 5)
            .map(w => w.replace(/[^a-zA-Z]/g, ''))
            .filter((v, i, a) => a.indexOf(v) === i)
            .slice(0, 5);
        
        this.anchors = nouns.length > 0 ? nouns : ['venture', 'technology', 'solution', 'model', 'platform'];
        this.detectedKeywords = keywords.slice(0, 8);

        return { problem: "Contextual Interrogation Active", keywords: this.detectedKeywords };
    }

    resetPool() {
        this.sessionPools = JSON.parse(JSON.stringify(this.questionTemplates));
    }

    generateQuestion(sharkIndex) {
        const shark = this.sharks[sharkIndex];
        let round = typeof globalTurnCounter !== 'undefined' ? globalTurnCounter : 0;
        let currentRound = round + 1; 

        if (typeof setElenaState === 'function') {
            setElenaState('anote', 'ANALYZING NEW DATA...');
        }

        if (!this.sessionPools) {
            this.resetPool();
        }

        let templates = this.sessionPools[shark.id];
        
        if (!templates || templates.length === 0) {
            this.sessionPools[shark.id] = [...this.questionTemplates[shark.id]];
            templates = this.sessionPools[shark.id];
        }

        let anchor = this.anchors[Math.floor(Math.random() * this.anchors.length)] || 'model';
        
        const randomIndex = Math.floor(Math.random() * templates.length);
        let template = templates.splice(randomIndex, 1)[0];
        
        let questionText = template.replace(/\[ANCHOR\]/g, anchor);

        let focus = "";
        if (currentRound === 1) focus = "Let's discuss your Concept. ";
        else if (currentRound === 2) focus = "Let's talk about Revenue. ";
        else if (currentRound === 3) focus = "Moving on to Scale. ";

        questionText = focus + questionText;
        this.pastQuestions.push(questionText);

        return { text: questionText, shark: shark };
    }

    evaluatePitch(input) {
        const lowerInput = input.toLowerCase().trim();
        if (lowerInput.includes('automation') || lowerInput.includes('automate')) {
            this.mentionedAutomation = true;
        }
        const feedback = [];
        
        const rejectionKeywords = ['no future', 'too complicated'];
        const isRejection = rejectionKeywords.some(k => lowerInput.includes(k));

        const triggerKeywords = ['high potential', 'profit margin', 'customer scale'];
        const isTrigger = triggerKeywords.some(k => lowerInput.includes(k));

        const forcePassKeywords = ['moat', 'kyc', 'tamil-first'];
        const hasNumber = /\d/.test(lowerInput);
        const isForcePass = forcePassKeywords.some(k => lowerInput.includes(k)) || hasNumber;

        this.sharks.forEach(shark => {
            if (shark.isOut) return;

            let message = "";
            let type = "FEEDBACK";

            if (isRejection) {
                shark.isOut = true;
                message = "I'm out. This sounds like it has no future or is just too complicated for my portfolio.";
                type = "EXIT";
            } else if (isForcePass) {
                shark.satisfaction = Math.min(100, shark.satisfaction + 30);
                message = "That's exactly what I wanted to hear. Strong data and clear focus.";
                type = "POSITIVE";
            } else if (isTrigger) {
                shark.satisfaction = Math.min(100, shark.satisfaction + 20);
                message = "That's exactly what I wanted to hear. The potential here is massive.";
                type = "POSITIVE";
            } else {
                const domainHits = this.keywords[shark.id]?.filter(k => lowerInput.includes(k)) || [];
                if (domainHits.length > 0) {
                    shark.satisfaction = Math.min(100, shark.satisfaction + 10);
                    message = `I appreciate the focus on ${domainHits[0]}. It shows depth.`;
                } else {
                    shark.satisfaction = Math.max(0, shark.satisfaction - 5);
                    message = "I'm still looking for more substance on your core model.";
                }
            }

            feedback.push({
                sharkId: shark.id,
                name: shark.name,
                satisfaction: shark.satisfaction,
                message: message,
                type: type
            });
        });

        return { feedback };
    }

    updateUI(activeIndex = -1) {
        this.sharks.forEach((shark, index) => {
            const card = document.getElementById(`shark-card-${shark.id}`);
            const fill = document.getElementById(`fill-${shark.id}`);

            if (card) {
                card.classList.remove('shark-reveal-anim');
                if (activeIndex !== -1) {
                    if (index === activeIndex) {
                        card.style.setProperty('display', 'block', 'important');
                        card.classList.remove('inactive-shark');
                        card.classList.add('active-shark', 'shark-reveal-anim');
                    } else {
                        card.style.setProperty('display', 'none', 'important');
                    }
                }
                if (shark.isOut) card.classList.add('is-out');
            }
            if (fill) fill.style.width = `${shark.satisfaction}%`;
        });
    }

    renderPanel(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;

        container.innerHTML = this.sharks.map((shark, index) => `
            <div class="investor-card glass-morphism ${index > 0 ? 'inactive-shark' : ''}" id="shark-card-${shark.id}" style="${index > 0 ? 'display:none' : 'display:block'}">
                <div class="aura-indicator" id="shark-status-${shark.id}" style="color: ${shark.statusColor}"></div>
                <div class="investor-avatar ${shark.id}-avatar"></div>
                <h3>${shark.name}</h3>
                <p class="strategy">${shark.domain}</p>
                
                <div class="progress-bar">
                    <div class="fill" id="fill-${shark.id}" style="width: ${shark.satisfaction}%"></div>
                </div>

                <div class="shark-quote" id="quote-${shark.id}">
                    "${shark.openingQuote}"
                </div>
            </div>
        `).join('');
    }
}

window.investorEngine = new InvestorEngine();