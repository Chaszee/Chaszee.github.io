const board = document.querySelector(".board");
const dropButton = document.querySelector(".drop");
const slots = document.querySelectorAll(".slot");
const next = document.querySelector(".arrow_next");
const prev = document.querySelector(".arrow_prev");
const historyList = document.querySelector(".history-list");
const bucketEls = document.querySelectorAll(".bucket");

const DROP_COLUMNS = [2, 3, 4, 5, 6, 7, 8];   
let dropColumn = 5;                           
const labels = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];


const MAX_HISTORY = 50;
let currentDigit = 0;
const locked = new Array(slots.length).fill(false);

let history = [];
let nextId = 1;
let selectedEntryId = null;

class Ball {
    constructor(board, startX) {
        this.board = board;
        this.x = startX;
        this.y = 0;
        this.vx = 0;
        this.vy = 0;
        this.scale = board.clientHeight / 500;   
        this.gravity = 0.4 * this.scale;
        this.floor = board.clientHeight * 0.88;
        this.done = false;
        this.bucket = null;
        this.touching = new Set();
        this.el = document.createElement("div");
        this.el.className = "ball";
        board.appendChild(this.el);
        this.radius = this.el.offsetWidth / 2;
        const ys = [...new Set(pegList.map(p => Math.round(p.y)))].sort((a, b) => a - b);
        this.rowGap = ys[1] - ys[0];
        this.render();
    }

    update() {
        const steps = 3;
        for (let s = 0; s < steps; s++) {
            this.vy += this.gravity / steps;
            this.x += this.vx / steps;
            this.y += this.vy / steps;

            this.collidePegs();
            this.collideWalls();

            if (this.y >= this.floor) {
                this.y = this.floor;
                this.vy = 0;
                this.done = true;
                const bucketWidth = this.board.clientWidth / 10;
                this.bucket = Math.min(9, Math.max(0, Math.floor(this.x / bucketWidth)));
                return;
            }
        }
    }

    collidePegs() {
        const bucketWidth = this.board.clientWidth / 10;
        for (const peg of pegList) {
            if (peg.overlaps(this)) {
                if (!this.touching.has(peg)) {
                    this.touching.add(peg);
    
                    const direction = Math.random() < 0.5 ? -1 : 1; // 50/50
                    const pop = 2 * this.scale;                               
                    const g = this.gravity;
    
                    const t = (pop + Math.sqrt(pop * pop + 2 * g * this.rowGap)) / g;
    
                    this.x = peg.x;                             
                    this.vx = direction * (bucketWidth / 2) / t;    
                    this.vy = -pop;
    
                    const dy = this.y - peg.y;
                    const sign = dy < 0 ? -1 : 1;
                    this.y = peg.y + sign * (this.radius + peg.r);
    
                    peg.flash();
                }
            } else {
                this.touching.delete(peg);
            }
        }
    }

    collideWalls() {
        const w = this.board.clientWidth;
        if (this.x < this.radius) {
            this.x = this.radius;
            this.vx *= -0.6;
        } else if (this.x > w - this.radius) {
            this.x = w - this.radius;
            this.vx *= -0.6;
        }
    }

    render() {
        this.el.style.left = this.x + "px";
        this.el.style.top = this.y + "px";
    }
}

class Peg {
    constructor(el, board) {
        this.el = el;
        this.board = board;
        this.measure();
    }

    measure() {
        const b = this.board.getBoundingClientRect();
        const r = this.el.getBoundingClientRect();
        this.x = r.left - b.left + r.width / 2;
        this.y = r.top - b.top + r.height / 2;
        const dot = parseFloat(getComputedStyle(this.el, "::before").width);
        this.r = dot / 2 + 3;
    }

    overlaps(ball) {
        return Math.hypot(ball.x - this.x, ball.y - this.y) < ball.radius + this.r;
    }

    flash() {
        this.el.classList.add("hit");
        setTimeout(() => this.el.classList.remove("hit"), 150);
    }
}

const pegList = [...document.querySelectorAll(".pegs i")].map(el => new Peg(el, board));
window.addEventListener("resize", () => pegList.forEach(p => p.measure()));

const dropPoints = document.createElement("div");
dropPoints.className = "drop-points";
DROP_COLUMNS.forEach(c => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "drop-point" + (c === dropColumn ? " selected" : "");
    b.dataset.col = c;
    b.style.left = c * 10 + "%";
    b.setAttribute("aria-label", "Drop position " + (c - 1));
    b.addEventListener("click", () => selectDropPoint(c));
    dropPoints.appendChild(b);
});
board.appendChild(dropPoints);

function selectDropPoint(c) {
    dropColumn = c;
    dropPoints.querySelectorAll(".drop-point").forEach(b =>
        b.classList.toggle("selected", Number(b.dataset.col) === c)
    );
}

//history stuff

function renderHistory() {
    historyList.innerHTML = "";
    history.forEach(entry => {
        const li = document.createElement("li");
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "entry" + (entry.id === selectedEntryId ? " selected" : "");

        const slotLabel = document.createElement("span");
        slotLabel.className = "entry-slot";
        slotLabel.textContent = "Slot " + (entry.slot + 1);

        const digit = document.createElement("span");
        digit.className = "entry-digit";
        digit.textContent = entry.digit;

        btn.append(slotLabel, digit);
        btn.addEventListener("click", () => useHistoryEntry(entry));
        li.appendChild(btn);
        historyList.appendChild(li);
    });
}

function useHistoryEntry(entry) {
    slots[currentDigit].textContent = entry.digit;
    locked[currentDigit] = true;
    selectedEntryId = entry.id;
    updateSelection();
    renderHistory();
}

function pushHistory(digit, slotIndex) {
    const entry = { id: nextId++, slot: slotIndex, digit };
    history.unshift(entry);             
    if (history.length > MAX_HISTORY) history.pop();
    selectedEntryId = entry.id;
    renderHistory();
}


function updateSelection() {
    slots.forEach((slot, i) => {
        slot.classList.toggle("active", i === currentDigit);
        slot.classList.toggle("locked", locked[i]);
    });
}

function selectSlot(i) {
    if (i < 0 || i > slots.length - 1) return;
    currentDigit = i;
    locked[i] = false;      
    updateSelection();
}
function shuffleBuckets() {
    for (let i = labels.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [labels[i], labels[j]] = [labels[j], labels[i]];
    }
    bucketEls.forEach((el, i) => (el.textContent = labels[i]));
}

function addDigit(digit, index) {
    slots[index].textContent = digit;
    locked[index] = true;
    pushHistory(digit, index);

    updateSelection();
}


function animate(ball, index) {
    ball.update();
    ball.render();
    if (ball.done) {
        addDigit(labels[ball.bucket], index);  
        ball.el.remove();
    } else {
        requestAnimationFrame(() => animate(ball, index));
    }
}

dropButton.addEventListener("click", () => {
    pegList.forEach(p => p.measure());
    shuffleBuckets();
    const ball = new Ball(board, board.clientWidth * dropColumn / 10);
    animate(ball, currentDigit);
});

next.addEventListener("click", () => selectSlot(currentDigit + 1));
prev.addEventListener("click", () => selectSlot(currentDigit - 1));
slots.forEach((slot, i) => slot.addEventListener("click", () => selectSlot(i)));

const submitButton = document.querySelector(".submit");

submitButton.addEventListener("click", () => {
    const allFilled = [...slots].every(slot => slot.textContent.trim() !== "");

    if (allFilled) {
        alert("Successfully inputted phone number");
    } else {
        alert("All digits have not been filled in");
    }
});

updateSelection();
renderHistory();