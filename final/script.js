const board = document.querySelector(".board");
const dropButton = document.querySelector(".drop");
const slots = document.querySelectorAll(".slot");
const pegs = document.querySelectorAll(".pegs i");
const next = document.querySelector(".arrow_next")
const prev = document.querySelector(".arrow_prev")
let currentDigit = 0;

console.log(pegs.length);

class Ball {
    constructor(board) {
        this.board = board;
        this.x = 500;//board.clientWidth / 2;
        this.y = 0;
        this.vy = 0;
        this.gravity = 0.4;
        this.floor = board.clientHeight * 0.88;
        this.done = false;
        this.bucket = null;
        this.el = document.createElement("div");
        this.el.className = "ball";
        board.appendChild(this.el);
        this.render();
    }
    update() {
        this.vy += this.gravity;
        this.y += this.vy;
        if (this.y >= this.floor) {
            this.y = this.floor;
            this.vy = 0;
            this.done = true;

            const bucketWidth = this.board.clientWidth / 10; //divides the board width into 10 buckets
            this.bucket = Math.min(9, Math.floor(this.x / bucketWidth));
        }
    }
    render() {
        this.el.style.left = this.x + "px";
        this.el.style.top = this.y + "px";
    }
}

function addDigit(digit) {
    slots[currentDigit].textContent = digit;
    //digitsFilled++;
}  

function animate(ball) {
    ball.update();
    ball.render();
    if (ball.done) {
        addDigit(ball.bucket);
        ball.el.remove();
    } else {
        requestAnimationFrame(() => animate(ball));
    }
}

dropButton.addEventListener("click", () => {
    //if (digitsFilled >= slots.length) return;
    const ball = new Ball(board);
    animate(ball);
});
next.addEventListener("click", () => {
    if (currentDigit >= 9) return;
    currentDigit++;
});
prev.addEventListener("click", () => {
    if (currentDigit >= 9) return;
    currentDigit--;
});
slots[5].textContent = 9;