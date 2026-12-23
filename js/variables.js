// ------------------------------
// GRID VARIABLES
// ------------------------------

const GAP = 1;
const SIZE = 50;
const STEP = SIZE + GAP;

// ------------------------------
// SPIRAL VARIABLES
// ------------------------------

const maxRadius = 150;
const minRadius = 50;
const padding = 20;

const button = document.querySelector(".magic button");
const setting = document.querySelector(".setting");
const hiddens = document.querySelectorAll(".hidden");
const lines = document.querySelectorAll(".menu .line");

const player = document.querySelector(".player");
const canvasBg = document.querySelector(".bg")
const menuButton = document.querySelector(".menu");
const buttonClass = document.querySelectorAll(".buttonClass")
const allInputs = document.querySelectorAll(".setting_input");

let spirals = [];
let attempts = 0;

// ------------------------------
// COLORS & ANIMATION STATE
// ------------------------------

let bgColor = "rgb(31, 30, 30)";
let spColor = "red";
let spShadowColor = null;
let spiralSizeMultiplier = 1;
let customRounds = null;

let rgbEnabled = false;
let roundsEnable = false;
let rounds = 0.04;
let targetRounds = 0.04;
let roundsSmoothness = 0.9;

const rgb = {
  hue: 0,
};

let canvasWidth;
let canvasHeight;

let colorTween = null;

const followStrength = -0.02;
const followSmoothness = 0.09;