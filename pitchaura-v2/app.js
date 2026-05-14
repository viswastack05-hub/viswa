// Pitchaura V2 - 3-Round System Overhaul
console.log("%c PITCHAURA V2: SYSTEM OVERHAUL ACTIVE ", "background: #7000ff; color: #fff; font-weight: bold; padding: 4px 8px; border-radius: 4px;");

// Global State
let currentPhase = 1; // START FROM THE PITCH PHASE
let globalTurnCounter = 0;
let meetingLog = [];
let activeSharks = []; // Selected 3 sharks for this session
let sessionSentiment = 0; // Numerical sentiment score

// Reactive State Handler for Elena
function setSessionSentiment(value) {
    sessionSentiment = value;

    // Conditional rendering equivalent via DOM updates
    if (sessionSentiment > 5) {
        setElenaState('positive', 'IMPRESSED');
    } else if (sessionSentiment < -5) {
        setElenaState('angry', 'SKEPTICAL');
    } else {
        setElenaState('idle', 'OBSERVING');
    }

    // Update the Interest Heat Bar
    const heatBar = document.getElementById('session-heat-bar');
    if (heatBar) {
        let percentage = 50 + (sessionSentiment * 2.5);
        if (percentage > 100) percentage = 100;
        if (percentage < 0) percentage = 0;
        heatBar.style.width = percentage + '%';
    }
}

// --- Utilities ---

function showScreen(screenId) {
    document.querySelectorAll('.screen-container').forEach(s => s.classList.add('hidden'));
    const target = document.getElementById(`screen-${screenId}`);
    if (target) {
        target.classList.remove('hidden');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

function startVictorySequence() {
    // DOM Override: Hide default HOT DEAL text and show Handshake container
    const verdictContent = document.getElementById('verdict-content');
    if (verdictContent) verdictContent.classList.add('hidden');
    
    const handshakeContainer = document.getElementById('victory-handshake-container');
    if (handshakeContainer) handshakeContainer.classList.remove('hidden');

    // Disable 'Retry' for 5 Seconds
    const retryBtn = document.getElementById('retry-btn');
    if (retryBtn) {
        retryBtn.style.display = 'none';
        setTimeout(() => {
            retryBtn.style.display = 'inline-block';
            if (handshakeContainer) handshakeContainer.appendChild(retryBtn);
        }, 5000);
    }

    // Update Status
    const statusEls = document.querySelectorAll('#elena-status');
    statusEls.forEach(el => {
        el.innerHTML = `<span class="pulse-dot"></span> DEAL SECURED`;
    });

    // 2. Applause Audio (Autoplay)
    const applause = document.getElementById('applause-audio');
    if (applause) {
        applause.volume = 0.5;
        applause.currentTime = 0;
        let playPromise = applause.play();
        if (playPromise !== undefined) {
            playPromise.catch(error => console.log('Autoplay prevented:', error));
        }
        
        setTimeout(() => {
            const fadeOut = setInterval(() => {
                if (applause.volume > 0.05) applause.volume -= 0.05;
                else {
                    clearInterval(fadeOut);
                    applause.pause();
                }
            }, 100);
        }, 5000);
    }

    // 3. Confetti Cannon
    if (window.confetti) {
        const duration = 5000;
        const end = Date.now() + duration;

        (function frame() {
            window.confetti({
                particleCount: 5,
                angle: 60,
                spread: 55,
                origin: { x: 0 },
                colors: ['#00ffcc', '#ffaa00']
            });
            window.confetti({
                particleCount: 5,
                angle: 120,
                spread: 55,
                origin: { x: 1 },
                colors: ['#00ffcc', '#ffaa00']
            });

            if (Date.now() < end) {
                requestAnimationFrame(frame);
            }
        }());
    }

    // 4. Term Sheet Overlay
    setTimeout(() => {
        const termSheet = document.getElementById('term-sheet-layer');
        if (termSheet) {
            termSheet.classList.remove('hidden');
            
            // Signature Animation with scratch sound
            setTimeout(() => {
                const sig = document.getElementById('elena-signature');
                const scratch = document.getElementById('scratch-audio');
                
                if (sig) sig.classList.add('draw-signature');
                if (scratch) {
                    scratch.volume = 0.6;
                    let scratchPromise = scratch.play();
                    if (scratchPromise !== undefined) {
                        scratchPromise.catch(e => console.log(e));
                    }
                }
            }, 500);
        }
    }, 1500);
}

function setElenaState(state, statusText) {
    document.querySelectorAll('.elena-dynamic-img').forEach(img => {
        if (state === 'idle') img.src = 'elena_idle.png';
        if (state === 'positive') img.src = 'elena_positive.png';
        if (state === 'angry') img.src = 'elena_angry.png';
        if (state === 'anote') img.src = 'elena_anote.png';
    });
    if (statusText) {
        const statusEls = document.querySelectorAll('#elena-status');
        statusEls.forEach(el => {
            el.innerHTML = `<span class="pulse-dot"></span> ${statusText}`;
        });
    }
}

// Observer UI logic removed as per requirements


// Staggered Blink Logic
// Blinking logic removed


function showFinalVerdict() {
    const overlay = document.getElementById('verdict-overlay');
    const grade = document.getElementById('verdict-grade');

    const inSharks = window.investorEngine.sharks.filter(s => !s.isOut);
    let avgSat = 0;
    if (inSharks.length > 0) {
        avgSat = inSharks.reduce((acc, curr) => acc + curr.satisfaction, 0) / inSharks.length;
    }

    if (avgSat >= 40) {
        grade.textContent = 'HOT DEAL';
        grade.style.background = 'linear-gradient(to bottom, #00ffcc, #0088aa)';
        startVictorySequence();
    } else if (avgSat >= 30) {
        grade.textContent = 'INTERESTING';
        grade.style.background = 'linear-gradient(to bottom, #ffaa00, #aa6600)';
    } else if (avgSat >= 20) {
        grade.textContent = 'NEEDS WORK';
        grade.style.background = 'linear-gradient(to bottom, #888, #444)';
    } else {
        grade.textContent = 'PASS';
        grade.style.background = 'linear-gradient(to bottom, #ff3366, #aa0033)';
    }

    grade.style.webkitBackgroundClip = 'text';
    overlay.classList.remove('hidden');
}

// --- Screen 1: The Pitch ---

function addLogEntry(message) {
    console.log(`[LOG] ${message}`);
}

function updateValuation() {
    const ask = parseFloat(document.getElementById('ask-amount').value) || 0;
    const equity = parseFloat(document.getElementById('ask-equity').value) || 0;
    const valuationField = document.getElementById('calculated-valuation');

    if (equity > 0) {
        const valuation = (ask / equity) * 100;
        valuationField.value = `$${valuation.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
    } else {
        valuationField.value = "$0";
    }
}

function submitPitch() {
    const pitch = document.getElementById('user-pitch').value.trim();

    if (!pitch) {
        alert("The panel is waiting. Please deliver your vision.");
        return;
    }

    // Professionalism Block Disabled - Founders can speak naturally
    currentPhase = 2;
    showScreen(2);

    if (window.investorEngine) {
        setElenaState('anote', 'ANALYZING PITCH...');
        window.investorEngine.setStage(pitch);
        window.investorEngine.extractIntelligence(pitch);
        window.investorEngine.renderPanel('shark-panel');

        // Randomly select 3 sharks for this 3-round session
        // We filter out any sharks that might be 'Out' (though unlikely at start)
        const allSharks = [0, 1, 2, 3, 4];
        activeSharks = allSharks.sort(() => 0.5 - Math.random());

        startInvestorAnalysis(pitch, () => {
            startSequentialQnA();
        });
    }
}

function startInvestorAnalysis(pitch, callback) {
    const container = document.getElementById('investor-analysis-container');
    const fill = document.getElementById('analysis-fill');
    const percent = document.getElementById('analysis-percent');
    const kwContainer = document.getElementById('detected-keywords');
    const probEl = document.getElementById('identified-problem');

    container.classList.remove('hidden');

    const intel = window.investorEngine.extractIntelligence(pitch);
    probEl.textContent = intel.problem;
    kwContainer.innerHTML = intel.keywords.map(k => `<span class="keyword-tag">${k.toUpperCase()}</span>`).join('');

    let progress = 0;
    const duration = 1500; // Snappier analysis
    const intervalTime = 50;
    const increment = (intervalTime / duration) * 100;

    const auditInterval = setInterval(() => {
        progress += increment;
        if (progress >= 100) {
            progress = 100;
            clearInterval(auditInterval);
            setTimeout(() => {
                container.classList.add('hidden');
                setElenaState('positive', 'PITCH ACCEPTED');
                setTimeout(() => setElenaState('idle', 'OBSERVING'), 2000);
                callback();
            }, 500);
        }
        fill.style.width = `${progress}%`;
        percent.textContent = `${Math.round(progress)}%`;
    }, intervalTime);
}

// --- Screen 2: The Boardroom (3 Rounds) ---

function startSequentialQnA() {
    globalTurnCounter = 0;
    renderCurrentTurn();
}

function renderCurrentTurn() {
    // Find the next available shark who isn't 'Out'
    let sharkIndex = -1;
    let found = false;

    // We iterate through our randomized activeSharks list starting from globalTurnCounter
    for (let i = globalTurnCounter; i < activeSharks.length; i++) {
        const idx = activeSharks[i];
        if (!window.investorEngine.sharks[idx].isOut) {
            sharkIndex = idx;
            // Shift our activeSharks so this one is at globalTurnCounter
            const temp = activeSharks[globalTurnCounter];
            activeSharks[globalTurnCounter] = activeSharks[i];
            activeSharks[i] = temp;
            found = true;
            break;
        }
    }

    if (!found) {
        // If no more sharks are in, go to ask screen early
        goToAskScreen();
        return;
    }

    const question = window.investorEngine.generateQuestion(sharkIndex);

    // UI Update
    window.investorEngine.updateUI(sharkIndex);

    const quoteEl = document.getElementById(`quote-${question.shark.id}`);
    if (quoteEl) {
        quoteEl.textContent = `"${question.text}"`;
        quoteEl.style.color = 'var(--accent-primary)';
    }

    document.getElementById('response-input').placeholder = `Respond to ${question.shark.name}...`;
    document.getElementById('response-input').focus();
}

function advanceTurn() {
    const input = document.getElementById('response-input');
    const response = input ? input.value.trim() : "";

    if (!response) {
        alert("Silence won't close the deal.");
        return;
    }

    // Evaluate
    const evaluation = window.investorEngine.evaluatePitch(response);

    // Show current shark's feedback
    const currentSharkIdx = activeSharks[globalTurnCounter];
    const currentSharkObj = window.investorEngine.sharks[currentSharkIdx];
    const currentFeedback = evaluation.feedback.find(f => f.sharkId === currentSharkObj.id);

    if (currentFeedback) {
        const quoteEl = document.getElementById(`quote-${currentFeedback.sharkId}`);
        if (quoteEl) {
            quoteEl.textContent = `"${currentFeedback.message}"`;
            quoteEl.style.color = currentFeedback.type === 'EXIT' ? '#ff3366' : '#00ffcc';
        }
        // Update UI to reflect new satisfaction
        window.investorEngine.updateUI(currentSharkIdx);
    }

    // Temporarily disable input
    const respondBtn = document.getElementById('respond-button');
    if (input) input.disabled = true;
    if (respondBtn) respondBtn.disabled = true;

    // Update Sentiment based on average shark satisfaction change
    const activeSharkObjs = window.investorEngine.sharks.filter(s => !s.isOut);
    if (activeSharkObjs.length > 0) {
        const totalSat = activeSharkObjs.reduce((acc, curr) => acc + curr.satisfaction, 0);
        const avgSat = totalSat / activeSharkObjs.length;

        // Map 0-100 avgSat to sessionSentiment (-20 to +20) so it drives Elena's mood and Heat Bar accurately
        const newSentiment = (avgSat - 50) / 2.5;

        setSessionSentiment(newSentiment);
    }

    meetingLog.push({
        round: globalTurnCounter + 1,
        response: response,
        feedback: evaluation.feedback
    });

    // Pause to let the user read the reaction before moving to the next shark
    setTimeout(() => {
        globalTurnCounter++;
        if (input) {
            input.value = "";
            input.disabled = false;
        }
        if (respondBtn) respondBtn.disabled = false;

        if (globalTurnCounter < 3) {
            renderCurrentTurn();
        } else {
            // Decision Time
            setTimeout(() => {
                showFinalVerdict();
            }, 1000);
        }
    }, 3500);
}

function goToAskScreen() {
    currentPhase = 3;
    showScreen(3);

    // Update summary of sharks who are still in
    const summaryContainer = document.getElementById('investor-verdict-summary');
    const inSharks = window.investorEngine.sharks.filter(s => !s.isOut);

    if (inSharks.length === 0) {
        summaryContainer.innerHTML = `<p style="color: #ff4d4d;">All investors have dropped out. The session is over.</p>`;
    } else {
        summaryContainer.innerHTML = `
            <p>Remaining engaged investors: ${inSharks.length}</p>
            <div class="mini-shark-list">
                ${inSharks.map(s => `<span class="mini-shark-badge" style="border-color: ${s.statusColor}">${s.name}</span>`).join('')}
            </div>
        `;
    }
}

function finalizeDeal() {
    const amount = document.getElementById('ask-amount').value;
    const equity = document.getElementById('ask-equity').value;
    const inSharks = window.investorEngine.sharks.filter(s => !s.isOut);

    const success = inSharks.length > 0;

    const overlay = document.createElement('div');
    overlay.className = 'verdict-overlay';
    overlay.innerHTML = `
        <div class="verdict-content glass-morphism ${success ? 'success' : 'fail'}">
            <h2 class="verdict-title">${success ? "OFFER RECEIVED" : "NO DEAL"}</h2>
            <p class="verdict-message">
                ${success
            ? `You secured backing from ${inSharks.length} investors for $${parseInt(amount).toLocaleString()} at ${equity}% equity.`
            : "The panel found the risks too high for an investment at this time."}
            </p>
            <button class="btn-launch" onclick="location.reload()">START NEW SESSION</button>
        </div>
    `;
    document.body.appendChild(overlay);
}

function forceStartBoardroom() {
    console.log("FORCE START BOARDROOM: Bypassing Landing Page...");
    const dummyPitch = "We are building a decentralized AI infrastructure for autonomous agents to negotiate high-stakes deals without human intervention.";

    currentPhase = 2;
    showScreen(2);

    if (window.investorEngine) {
        window.investorEngine.setStage(dummyPitch);
        window.investorEngine.extractIntelligence(dummyPitch);
        window.investorEngine.renderPanel('shark-panel');

        // Randomly select 3 sharks
        const allSharks = [0, 1, 2, 3, 4];
        activeSharks = allSharks.sort(() => 0.5 - Math.random());

        // Skip analysis animation for force-start
        startSequentialQnA();
        // updateObserverUI(); removed

    }
}

// --- Init ---
document.addEventListener('DOMContentLoaded', () => {
    // FORCE INITIAL STATE CHECK
    if (currentPhase === 2) {
        forceStartBoardroom();
    } else {
        showScreen(1);
    }

    // Nav Button Hook
    const boardLiveBtn = document.getElementById('boardroom-live-btn');
    if (boardLiveBtn) {
        boardLiveBtn.addEventListener('click', forceStartBoardroom);
    }

    const askInput = document.getElementById('ask-amount');
    const equityInput = document.getElementById('ask-equity');
    if (askInput && equityInput) {
        askInput.addEventListener('input', updateValuation);
        equityInput.addEventListener('input', updateValuation);
    }

    const respondBtn = document.getElementById('respond-button');
    if (respondBtn) {
        respondBtn.addEventListener('click', advanceTurn);
    }

    const pitchArea = document.getElementById('user-pitch');
    const wordCounter = document.getElementById('word-counter');
    const responseArea = document.getElementById('response-input');

    let typingTimeout;
    const handleTyping = (e) => {
        if (!e || !e.target) return;
        const text = e.target.value.toLowerCase();

        if (text.includes('high margin')) {
            setElenaState('positive', 'IMPRESSED');
            sessionSentiment = 10; // Force positive state
        } else {
            setElenaState('anote', 'LISTENING...');
        }

        clearTimeout(typingTimeout);
        typingTimeout = setTimeout(() => {
            setSessionSentiment(sessionSentiment);
        }, 1500);
    };

    if (pitchArea) {
        pitchArea.addEventListener('focus', handleTyping);
        pitchArea.addEventListener('input', (e) => {
            handleTyping(e);
            const words = pitchArea.value.trim().split(/\s+/).filter(w => w.length > 0);
            if (wordCounter) {
                wordCounter.textContent = `Words: ${words.length}`;
                wordCounter.style.color = "var(--accent-primary)";
            }
        });
    }

    if (responseArea) {
        responseArea.addEventListener('focus', handleTyping);
        responseArea.addEventListener('input', handleTyping);
    }
});
