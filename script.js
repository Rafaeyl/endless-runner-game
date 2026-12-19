
/* ============================================
   CUSTOMIZATION AND ADJUSTMENT — JAVASCRIPT
   Modify the values below to customize
   images, positions, sizes, and gameplay.
   ============================================ */

const CONFIG = {

    // ========================================
    // A. IMAGE ASSETS
    // Replace these paths with your PNG files.
    // Leave the paths as they are to use fallback graphics.
    // ========================================

    assets: {
        runner: "assets/runner.png",
        obstacle1: "assets/obstacle1.png",
        obstacle2: "assets/obstacle2.png",
        background: "assets/background.png",
        doodad1: "assets/doodad1.png",
        doodad2: "assets/doodad2.png"
    },


    // ========================================
    // B. RUNNER
    // ========================================

    runner: {

        // Horizontal position of the runner.
        x: 135,

        // Vertical adjustment relative to the ground.
        yOffset: 0,

        // Maximum displayed image width.
        maxWidth: 65,

        // Maximum displayed image height.
        maxHeight: 95,

        // Horizontal image adjustment.
        imageOffsetX: 0,

        // Vertical image adjustment.
        imageOffsetY: 40,

        // Jump force. More negative means higher jumps.
        jumpStrength: -650,

        // Gravity. Larger values make falling faster.
        gravity: 1800,

        // Horizontal collision padding.
        hitboxPaddingX: 12,

        // Vertical collision padding.
        hitboxPaddingY: 9
    },


    // ========================================
    // C. OBSTACLE 1
    // ========================================

    obstacle1: {

        // Maximum displayed width.
        maxWidth: 65,

        // Maximum displayed height.
        maxHeight: 88,

        // Horizontal image adjustment.
        imageOffsetX: 0,

        // Vertical image adjustment.
        imageOffsetY: 40,

        // Position adjustment relative to ground.
        groundOffset: 0,

        // Horizontal collision padding.
        hitboxPaddingX: 10,

        // Vertical collision padding.
        hitboxPaddingY: 8
    },


    // ========================================
    // D. OBSTACLE 2
    // ========================================

    obstacle2: {

        // Maximum displayed width.
        maxWidth: 65,

        // Maximum displayed height.
        maxHeight: 90,

        // Horizontal image adjustment.
        imageOffsetX: 0,

        // Vertical image adjustment.
        imageOffsetY: 40,

        // Position adjustment relative to ground.
        groundOffset: 0,

        // Horizontal collision padding.
        hitboxPaddingX: 10,

        // Vertical collision padding.
        hitboxPaddingY: 8
    },


    // ========================================
    // E. BACKGROUND
    // ========================================

    background: {

        // Horizontal image adjustment.
        offsetX: 0,

        // Vertical image adjustment.
        offsetY: 0,

        // Additional background scaling.
        scale: 1,

        // Background horizontal scrolling speed.
        scrollSpeed: 35,

        // Background fallback color.
        fallbackColor: "#454545",

        // Image alignment: center or bottom.
        alignment: "center"
    },


    // ========================================
    // F. DOODAD 1
    // Black smoke and environmental effects.
    // ========================================

    doodad1: {

        // Initial horizontal position.
        x: 0,

        // Vertical position.
        y: 165,

        // Maximum displayed width.
        maxWidth: 105,

        // Maximum displayed height.
        maxHeight: 95,

        // Horizontal image adjustment.
        imageOffsetX: 0,

        // Vertical image adjustment.
        imageOffsetY: 0,

        // Enable repeated scenery.
        repeat: true,

        // Distance between repeated instances.
        spacing: 75,

        // Horizontal scrolling speed.
        scrollSpeed: 48
    },


    // ========================================
    // G. DOODAD 2
    // Dead figures and scattered remains.
    // ========================================

    doodad2: {

        // Initial horizontal position.
        x: 200,

        // Vertical position.
        y: 335,

        // Maximum displayed width.
        maxWidth: 82,

        // Maximum displayed height.
        maxHeight: 48,

        // Horizontal image adjustment.
        imageOffsetX: 0,

        // Vertical image adjustment.
        imageOffsetY: 0,

        // Enable repeated scenery.
        repeat: true,

        // Distance between repeated instances.
        spacing: 230,

        // Horizontal scrolling speed.
        scrollSpeed: 145
    },


    // ========================================
    // H. GAMEPLAY
    // ========================================

    gameplay: {

        // Starting movement speed.
        startingSpeed: 360,

        // Maximum movement speed.
        maxSpeed: 720,

        // Speed increase per second.
        difficultyIncrease: 8,

        // Minimum obstacle spacing.
        minObstacleSpacing: 320,

        // Maximum obstacle spacing.
        maxObstacleSpacing: 480
    },


    // ========================================
    // I. DEBUG - HITBOX VISUALIZATION
    // ========================================

    debug: {

        // Enable or disable collision outlines.
        showHitboxes: false,

        // Runner hitbox outline color.
        runnerHitboxColor: "#00FF00",

        // Obstacle hitbox outline color.
        obstacleHitboxColor: "#FF0000",

        // Hitbox outline thickness.
        hitboxLineWidth: 2
    }

};


/* ============================================
   END OF CUSTOMIZATION AND ADJUSTMENT
   GAME LOGIC BELOW
   ============================================ */


/* ============================================
   1. HTML ELEMENTS
   ============================================ */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreDisplay = document.getElementById("scoreDisplay");
const highScoreDisplay = document.getElementById("highScoreDisplay");

const gameOverlay = document.getElementById("gameOverlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayMessage = document.getElementById("overlayMessage");

const startButton = document.getElementById("startButton");
const assetStatus = document.getElementById("assetStatus");

const gameTitle = document.getElementById("gameTitle");
const gameDescription = document.getElementById("gameDescription");
const gameInstructions = document.getElementById("gameInstructions");


/* ============================================
   2. CANVAS SETTINGS
   ============================================ */

const GAME_WIDTH = 960;
const GAME_HEIGHT = 450;

const GROUND_Y = 390;

canvas.width = GAME_WIDTH;
canvas.height = GAME_HEIGHT;

const STORAGE_KEY = "filipinoZombieRunnerHighScore";


/* ============================================
   3. GAME STATE
   ============================================ */

let gameState = "ready";

let score = 0;
let highScore = loadHighScore();

let gameSpeed = CONFIG.gameplay.startingSpeed;

let lastFrameTime = 0;
let animationFrameId = null;

let backgroundOffset = 0;
let gameTime = 0;

let obstacleTimer = 0;
let nextObstacleSpacing = 0;

let runnerVelocityY = 0;
let runnerY = 0;

let runnerGroundY = GROUND_Y;

let obstacles = [];

let doodad1Instances = [];
let doodad2Instances = [];

let assetImages = {};
let fallbackCanvases = {};

let loadedAssetCount = 0;
let failedAssetCount = 0;

let assetsReady = false;


/* ============================================
   4. HTML COMPATIBILITY CHECK
   ============================================ */

const requiredElements = [
    "gameCanvas",
    "gameTitle",
    "gameDescription",
    "gameInstructions",
    "scoreDisplay",
    "highScoreDisplay",
    "gameOverlay",
    "overlayTitle",
    "overlayMessage",
    "startButton",
    "assetStatus"
];

for (const elementId of requiredElements) {

    if (!document.getElementById(elementId)) {
        throw new Error(
            "Missing required HTML element: " + elementId
        );
    }

}

if (!ctx) {
    throw new Error("Your browser does not support Canvas.");
}


/* ============================================
   5. HIGH SCORE STORAGE
   ============================================ */

function loadHighScore() {

    try {

        const savedScore = localStorage.getItem(STORAGE_KEY);

        const parsedScore = Number(savedScore);

        if (
            savedScore !== null &&
            Number.isFinite(parsedScore) &&
            parsedScore >= 0
        ) {
            return parsedScore;
        }

    } catch (error) {

        console.warn("High score storage is unavailable.", error);

    }

    return 0;

}


function saveHighScore() {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            String(highScore)
        );

    } catch (error) {

        console.warn("Unable to save high score.", error);

    }

}


function updateScoreDisplay() {

    scoreDisplay.textContent = Math.floor(score).toString();

    highScoreDisplay.textContent =
        Math.floor(highScore).toString();

}


/* ============================================
   6. IMAGE LOADING
   ============================================ */

function loadAssets() {

    const assetNames = [
        "runner",
        "obstacle1",
        "obstacle2",
        "background",
        "doodad1",
        "doodad2"
    ];

    const totalAssets = assetNames.length;

    assetImages = {};

    loadedAssetCount = 0;
    failedAssetCount = 0;

    for (const name of assetNames) {

        const image = new Image();

        assetImages[name] = image;

        image.onload = function () {

            loadedAssetCount++;

            checkAssetLoading(totalAssets);

        };

        image.onerror = function () {

            failedAssetCount++;

            checkAssetLoading(totalAssets);

        };

        image.src = CONFIG.assets[name];

    }

}


function checkAssetLoading(totalAssets) {

    const finished =
        loadedAssetCount + failedAssetCount;

    assetStatus.textContent =
        "Loading graphics: " +
        finished +
        " / " +
        totalAssets;

    if (finished >= totalAssets) {

        assetsReady = true;

        createFallbackCanvases();

        initializeDoodads();

        updateAssetStatus();

        drawGame();

    }

}


function updateAssetStatus() {

    const available = loadedAssetCount;

    const fallback = failedAssetCount;

    if (fallback === 0) {

        assetStatus.textContent =
            "All game images loaded successfully.";

    } else if (available === 0) {

        assetStatus.textContent =
            "Using built-in Canvas graphics. Ready to play!";

    } else {

        assetStatus.textContent =
            available +
            " images loaded. " +
            fallback +
            " using built-in Canvas graphics.";

    }

}


/* ============================================
   7. IMAGE DIMENSION CALCULATIONS
   ============================================ */

// Automatically fit an image inside its maximum dimensions.

function calculateImageSize(
    originalWidth,
    originalHeight,
    maxWidth,
    maxHeight
) {

    if (originalWidth <= 0 || originalHeight <= 0) {

        return {
            width: maxWidth,
            height: maxHeight
        };

    }

    const scale = Math.min(
        maxWidth / originalWidth,
        maxHeight / originalHeight
    );

    return {
        width: originalWidth * scale,
        height: originalHeight * scale
    };

}


// Get the dimensions of an asset.
// Loaded PNG images and fallback graphics use the same calculation.

function getAssetSize(name) {

    const image = assetImages[name];

    let originalWidth;
    let originalHeight;

    if (
        image &&
        image.complete &&
        image.naturalWidth > 0
    ) {

        originalWidth = image.naturalWidth;
        originalHeight = image.naturalHeight;

    } else {

        const fallback = fallbackCanvases[name];

        originalWidth = fallback.width;
        originalHeight = fallback.height;

    }

    let maxWidth;
    let maxHeight;

    if (name === "runner") {

        maxWidth = CONFIG.runner.maxWidth;
        maxHeight = CONFIG.runner.maxHeight;

    } else if (name === "obstacle1") {

        maxWidth = CONFIG.obstacle1.maxWidth;
        maxHeight = CONFIG.obstacle1.maxHeight;

    } else if (name === "obstacle2") {

        maxWidth = CONFIG.obstacle2.maxWidth;
        maxHeight = CONFIG.obstacle2.maxHeight;

    } else if (name === "doodad1") {

        maxWidth = CONFIG.doodad1.maxWidth;
        maxHeight = CONFIG.doodad1.maxHeight;

    } else if (name === "doodad2") {

        maxWidth = CONFIG.doodad2.maxWidth;
        maxHeight = CONFIG.doodad2.maxHeight;

    } else {

        maxWidth = GAME_WIDTH;
        maxHeight = GAME_HEIGHT;

    }

    return calculateImageSize(
        originalWidth,
        originalHeight,
        maxWidth,
        maxHeight
    );

}


/* ============================================
   8. FALLBACK GRAPHICS
   ============================================ */

// Each fallback graphic is drawn onto an offscreen Canvas.
// This makes PNG replacement and fallback rendering consistent.

function createFallbackCanvases() {

    fallbackCanvases.runner = createFallbackCanvas(
        100,
        130,
        drawRunnerFallback
    );

    fallbackCanvases.obstacle1 = createFallbackCanvas(
        100,
        130,
        drawObstacle1Fallback
    );

    fallbackCanvases.obstacle2 = createFallbackCanvas(
        100,
        130,
        drawObstacle2Fallback
    );

    fallbackCanvases.background = createFallbackCanvas(
        GAME_WIDTH,
        GAME_HEIGHT,
        drawBackgroundFallback
    );

    fallbackCanvases.doodad1 = createFallbackCanvas(
        130,
        110,
        drawDoodad1Fallback
    );

    fallbackCanvases.doodad2 = createFallbackCanvas(
        120,
        65,
        drawDoodad2Fallback
    );

}


function createFallbackCanvas(width, height, drawFunction) {

    const offscreen = document.createElement("canvas");

    offscreen.width = width;
    offscreen.height = height;

    const drawingContext = offscreen.getContext("2d");

    drawFunction(drawingContext);

    return offscreen;

}


/* ============================================
   9. RUNNER FALLBACK GRAPHIC
   Filipino office employee
   ============================================ */

function drawRunnerFallback(c) {

    // Legs and shoes.

    c.fillStyle = "#222222";

    c.fillRect(35, 88, 13, 25);
    c.fillRect(52, 88, 13, 25);

    c.fillStyle = "#111111";

    c.fillRect(29, 109, 24, 9);
    c.fillRect(52, 109, 23, 9);

    // Office trousers.

    c.fillStyle = "#242D3B";

    c.fillRect(34, 73, 34, 28);

    // Body and office shirt.

    c.fillStyle = "#F1F1F1";

    c.fillRect(27, 40, 47, 40);

    // Shirt shading.

    c.fillStyle = "#D2D2D2";

    c.fillRect(27, 40, 7, 39);

    // Tie.

    c.fillStyle = "#C62828";

    c.beginPath();
    c.moveTo(47, 42);
    c.lineTo(55, 42);
    c.lineTo(53, 67);
    c.lineTo(51, 73);
    c.lineTo(48, 67);
    c.closePath();
    c.fill();

    // Tie knot.

    c.fillRect(46, 40, 10, 7);

    // Arms.

    c.fillStyle = "#D99B72";

    c.fillRect(18, 47, 10, 29);
    c.fillRect(72, 47, 10, 29);

    // Hands.

    c.fillStyle = "#C98B65";

    c.beginPath();
    c.arc(23, 77, 6, 0, Math.PI * 2);
    c.arc(77, 77, 6, 0, Math.PI * 2);
    c.fill();

    // Neck.

    c.fillStyle = "#D99B72";

    c.fillRect(43, 31, 15, 13);

    // Head.

    c.fillStyle = "#C98B65";

    c.beginPath();
    c.arc(50, 25, 22, 0, Math.PI * 2);
    c.fill();

    // Hair.

    c.fillStyle = "#222222";

    c.beginPath();
    c.arc(50, 18, 22, Math.PI, Math.PI * 2);
    c.fill();

    c.fillRect(28, 15, 8, 13);

    // Eyes.

    c.fillStyle = "#111111";

    c.fillRect(41, 24, 4, 4);
    c.fillRect(57, 24, 4, 4);

    // Mouth.

    c.strokeStyle = "#693E30";
    c.lineWidth = 2;

    c.beginPath();
    c.moveTo(44, 37);
    c.lineTo(56, 37);
    c.stroke();

    // ID lace.

    c.strokeStyle = "#FFD000";
    c.lineWidth = 2;

    c.beginPath();
    c.moveTo(62, 42);
    c.lineTo(62, 55);
    c.stroke();

    // Identification card.

    c.fillStyle = "#FFD000";

    c.fillRect(58, 54, 9, 12);

    c.fillStyle = "#333333";

    c.fillRect(60, 57, 5, 2);

}


/* ============================================
   10. OBSTACLE 1 FALLBACK GRAPHIC
   Male zombie
   ============================================ */

function drawObstacle1Fallback(c) {

    // Legs.

    c.fillStyle = "#292929";

    c.fillRect(34, 87, 13, 27);
    c.fillRect(54, 87, 13, 27);

    // Torn clothing.

    c.fillStyle = "#404D3A";

    c.fillRect(29, 48, 44, 44);

    // Shirt damage.

    c.fillStyle = "#263226";

    c.fillRect(35, 57, 12, 17);
    c.fillRect(54, 75, 12, 10);

    // Arms.

    c.fillStyle = "#8B9B64";

    c.fillRect(13, 53, 15, 30);
    c.fillRect(73, 53, 15, 30);

    // Hands.

    c.fillStyle = "#A7AD75";

    c.beginPath();

    c.arc(20, 84, 8, 0, Math.PI * 2);
    c.arc(80, 84, 8, 0, Math.PI * 2);

    c.fill();

    // Neck.

    c.fillStyle = "#A7AD75";

    c.fillRect(41, 34, 18, 16);

    // Head.

    c.fillStyle = "#8B9B64";

    c.beginPath();
    c.arc(50, 27, 23, 0, Math.PI * 2);
    c.fill();

    // Hair.

    c.fillStyle = "#292929";

    c.beginPath();
    c.arc(50, 14, 22, Math.PI, Math.PI * 2);
    c.fill();

    // Damaged face.

    c.fillStyle = "#541F1F";

    c.fillRect(36, 23, 8, 7);

    // Eyes.

    c.fillStyle = "#FF3333";

    c.fillRect(43, 25, 5, 5);
    c.fillRect(60, 25, 5, 5);

    // Mouth.

    c.fillStyle = "#242424";

    c.fillRect(42, 39, 18, 5);

    // Teeth.

    c.fillStyle = "#F2F2F2";

    c.fillRect(45, 39, 4, 3);
    c.fillRect(54, 39, 4, 3);

    // Blood marks.

    c.fillStyle = "#9E1717";

    c.fillRect(28, 55, 6, 12);
    c.fillRect(65, 69, 5, 9);

}


/* ============================================
   11. OBSTACLE 2 FALLBACK GRAPHIC
   Female zombie
   ============================================ */

function drawObstacle2Fallback(c) {

    // Legs.

    c.fillStyle = "#292929";

    c.fillRect(35, 88, 13, 27);
    c.fillRect(54, 88, 13, 27);

    // Torn skirt.

    c.fillStyle = "#452D40";

    c.beginPath();

    c.moveTo(31, 72);
    c.lineTo(70, 72);
    c.lineTo(77, 98);
    c.lineTo(25, 98);

    c.closePath();
    c.fill();

    // Body.

    c.fillStyle = "#6C8055";

    c.fillRect(31, 47, 39, 35);

    // Torn clothing.

    c.fillStyle = "#4B553E";

    c.fillRect(34, 60, 12, 13);
    c.fillRect(54, 50, 10, 18);

    // Arms.

    c.fillStyle = "#A5B27A";

    c.fillRect(17, 52, 13, 30);
    c.fillRect(70, 52, 13, 30);

    // Hands.

    c.beginPath();

    c.arc(23, 84, 7, 0, Math.PI * 2);
    c.arc(77, 84, 7, 0, Math.PI * 2);

    c.fill();

    // Neck.

    c.fillRect(43, 36, 15, 14);

    // Head.

    c.fillStyle = "#A5B27A";

    c.beginPath();
    c.arc(50, 27, 21, 0, Math.PI * 2);
    c.fill();

    // Long dark hair.

    c.fillStyle = "#211C25";

    c.beginPath();
    c.arc(50, 18, 24, Math.PI, Math.PI * 2);
    c.fill();

    c.fillRect(26, 16, 9, 52);
    c.fillRect(66, 17, 9, 48);

    // Eyes.

    c.fillStyle = "#FF3333";

    c.fillRect(41, 25, 6, 5);
    c.fillRect(58, 25, 6, 5);

    // Mouth.

    c.fillStyle = "#292929";

    c.fillRect(43, 38, 15, 5);

    // Blood marks.

    c.fillStyle = "#9E1717";

    c.fillRect(35, 55, 5, 12);
    c.fillRect(64, 73, 5, 9);

}


/* ============================================
   12. BACKGROUND FALLBACK GRAPHIC
   Destroyed city
   ============================================ */

function drawBackgroundFallback(c) {

    // Sky.

    c.fillStyle = "#34383A";

    c.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Distant sky glow.

    c.fillStyle = "#493C37";

    c.fillRect(0, 170, GAME_WIDTH, 100);

    // Distant buildings.

    c.fillStyle = "#505050";

    c.fillRect(20, 100, 140, 220);
    c.fillRect(180, 145, 125, 175);
    c.fillRect(345, 75, 155, 245);
    c.fillRect(530, 130, 130, 190);
    c.fillRect(690, 90, 115, 230);
    c.fillRect(835, 120, 125, 200);

    // Building damage.

    c.fillStyle = "#292929";

    c.fillRect(120, 100, 40, 20);
    c.fillRect(345, 75, 50, 20);
    c.fillRect(690, 90, 35, 22);

    // Broken building tops.

    c.fillStyle = "#252525";

    c.beginPath();
    c.moveTo(345, 75);
    c.lineTo(375, 42);
    c.lineTo(395, 75);
    c.fill();

    c.beginPath();
    c.moveTo(690, 90);
    c.lineTo(720, 55);
    c.lineTo(740, 90);
    c.fill();

    // Windows.

    c.fillStyle = "#D0A44B";

    for (let x = 35; x < 145; x += 35) {

        c.fillRect(x, 130, 15, 20);
        c.fillRect(x, 185, 15, 20);

    }

    for (let x = 365; x < 485; x += 35) {

        c.fillRect(x, 110, 15, 20);
        c.fillRect(x, 170, 15, 20);

    }

    for (let x = 710; x < 790; x += 35) {

        c.fillRect(x, 125, 15, 20);
        c.fillRect(x, 190, 15, 20);

    }

    // Damaged building sections.

    c.fillStyle = "#222222";

    c.fillRect(80, 225, 32, 45);
    c.fillRect(420, 230, 38, 45);
    c.fillRect(735, 230, 30, 50);

    // Roadside smoke haze.

    c.fillStyle = "#444444";

    c.fillRect(0, 310, GAME_WIDTH, 20);

    // Road.

    c.fillStyle = "#292929";

    c.fillRect(0, 330, GAME_WIDTH, 120);

    // Ground.

    c.fillStyle = "#181818";

    c.fillRect(0, GROUND_Y, GAME_WIDTH, 60);

    // Road markings.

    c.fillStyle = "#D1AD38";

    for (let x = 0; x < GAME_WIDTH; x += 150) {

        c.fillRect(x + 25, 415, 65, 5);

    }

    // Abandoned vehicle 1.

    drawBackgroundCar(c, 110, 318, 115, 50);

    // Abandoned vehicle 2.

    drawBackgroundCar(c, 630, 325, 125, 45);

    // Scattered debris.

    c.fillStyle = "#777777";

    c.fillRect(280, 372, 22, 8);
    c.fillRect(480, 385, 18, 7);
    c.fillRect(850, 370, 30, 9);

    // Blood stains.

    c.fillStyle = "#801818";

    c.beginPath();
    c.ellipse(350, 407, 28, 7, 0, 0, Math.PI * 2);
    c.ellipse(780, 425, 18, 5, 0, 0, Math.PI * 2);
    c.fill();

}


function drawBackgroundCar(c, x, y, width, height) {

    // Vehicle body.

    c.fillStyle = "#484D50";

    c.fillRect(x, y + 15, width, height - 15);

    // Windows.

    c.fillStyle = "#202B31";

    c.fillRect(x + 20, y + 3, 30, 17);
    c.fillRect(x + 55, y + 3, 35, 17);

    // Vehicle damage.

    c.fillStyle = "#252525";

    c.fillRect(x + 42, y + 19, 14, 8);

    // Wheels.

    c.fillStyle = "#111111";

    c.beginPath();

    c.arc(x + 25, y + height - 3, 12, 0, Math.PI * 2);
    c.arc(x + width - 25, y + height - 3, 12, 0, Math.PI * 2);

    c.fill();

    // Wheel centers.

    c.fillStyle = "#777777";

    c.beginPath();

    c.arc(x + 25, y + height - 3, 5, 0, Math.PI * 2);
    c.arc(x + width - 25, y + height - 3, 5, 0, Math.PI * 2);

    c.fill();

    // Headlight.

    c.fillStyle = "#D5AA35";

    c.fillRect(x + width - 5, y + 25, 5, 8);

}


/* ============================================
   13. DOODAD 1 FALLBACK GRAPHIC
   Black smoke
   ============================================ */

function drawDoodad1Fallback(c) {

    c.fillStyle = "rgba(20, 20, 20, 0.65)";

    c.beginPath();

    c.arc(38, 65, 22, 0, Math.PI * 2);
    c.arc(62, 43, 27, 0, Math.PI * 2);
    c.arc(88, 60, 25, 0, Math.PI * 2);
    c.arc(105, 72, 18, 0, Math.PI * 2);

    c.fill();

    // Darker smoke details.

    c.fillStyle = "rgba(10, 10, 10, 0.45)";

    c.beginPath();

    c.arc(58, 72, 16, 0, Math.PI * 2);
    c.arc(90, 40, 18, 0, Math.PI * 2);

    c.fill();

    // Small blood-colored smoke accent.

    c.fillStyle = "rgba(100, 20, 20, 0.35)";

    c.beginPath();
    c.arc(45, 84, 9, 0, Math.PI * 2);
    c.fill();

}


/* ============================================
   14. DOODAD 2 FALLBACK GRAPHIC
   Dead figures
   ============================================ */

function drawDoodad2Fallback(c) {

    // Ground shadow.

    c.fillStyle = "rgba(0, 0, 0, 0.35)";

    c.beginPath();
    c.ellipse(59, 53, 48, 7, 0, 0, Math.PI * 2);
    c.fill();

    // Body.

    c.fillStyle = "#444A43";

    c.fillRect(35, 25, 47, 17);

    // Head.

    c.fillStyle = "#9B8D70";

    c.beginPath();
    c.arc(24, 32, 11, 0, Math.PI * 2);
    c.fill();

    // Clothing.

    c.fillStyle = "#292929";

    c.fillRect(42, 25, 30, 17);

    // Legs.

    c.fillStyle = "#202020";

    c.fillRect(72, 27, 21, 8);
    c.fillRect(72, 37, 20, 7);

    // Arms.

    c.fillStyle = "#8C9872";

    c.fillRect(38, 39, 24, 7);

    // Blood.

    c.fillStyle = "#861515";

    c.beginPath();
    c.ellipse(31, 49, 18, 5, 0, 0, Math.PI * 2);
    c.fill();

    // Clothing damage.

    c.fillStyle = "#A31C1C";

    c.fillRect(49, 29, 8, 5);

}


/* ============================================
   15. GENERIC ASSET DRAWING
   ============================================ */

// Draw a loaded PNG or its fallback graphic.
// The same sizing rules are used for both.

function drawAsset(name, x, y, width, height, time = 0) {

    const image = assetImages[name];

    const useImage =
        image &&
        image.complete &&
        image.naturalWidth > 0;

    if (useImage) {

        ctx.drawImage(
            image,
            x,
            y,
            width,
            height
        );

    } else {

        const fallback = fallbackCanvases[name];

        if (fallback) {

            ctx.drawImage(
                fallback,
                x,
                y,
                width,
                height
            );

        }

    }

}


/* ============================================
   16. BACKGROUND RENDERING
   ============================================ */

function drawBackground() {

    const image = assetImages.background;

    const useImage =
        image &&
        image.complete &&
        image.naturalWidth > 0;

    if (!useImage) {

        const fallback = fallbackCanvases.background;

        if (!fallback) {

            ctx.fillStyle = CONFIG.background.fallbackColor;
            ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

            return;

        }

        const offset = backgroundOffset % GAME_WIDTH;

        const x1 = -offset + CONFIG.background.offsetX;
        const x2 = x1 + GAME_WIDTH;

        ctx.drawImage(
            fallback,
            x1,
            CONFIG.background.offsetY,
            GAME_WIDTH,
            GAME_HEIGHT
        );

        ctx.drawImage(
            fallback,
            x2,
            CONFIG.background.offsetY,
            GAME_WIDTH,
            GAME_HEIGHT
        );

        return;

    }

    const imageWidth = image.naturalWidth;
    const imageHeight = image.naturalHeight;

    const coverScale = Math.max(
        GAME_WIDTH / imageWidth,
        GAME_HEIGHT / imageHeight
    ) * CONFIG.background.scale;

    const width = imageWidth * coverScale;
    const height = imageHeight * coverScale;

    const y = CONFIG.background.alignment === "bottom"
        ? GAME_HEIGHT - height
        : (GAME_HEIGHT - height) / 2;

    const offset = backgroundOffset % width;

    const x1 = -offset + CONFIG.background.offsetX;
    const x2 = x1 + width;

    ctx.save();

    ctx.beginPath();
    ctx.rect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    ctx.clip();

    ctx.drawImage(
        image,
        x1,
        y + CONFIG.background.offsetY,
        width,
        height
    );

    ctx.drawImage(
        image,
        x2,
        y + CONFIG.background.offsetY,
        width,
        height
    );

    ctx.restore();

}


/* ============================================
   17. DOODAD POSITIONING
   ============================================ */

function getDoodadSize(name) {

    return getAssetSize(name);

}


function initializeDoodads() {

    doodad1Instances = [];
    doodad2Instances = [];

    createDoodadInstances(
        "doodad1",
        CONFIG.doodad1,
        doodad1Instances
    );

    createDoodadInstances(
        "doodad2",
        CONFIG.doodad2,
        doodad2Instances
    );

}


function createDoodadInstances(name, settings, instances) {

    const size = getDoodadSize(name);

    if (!settings.repeat) {

        instances.push({
            x: settings.x,
            y: settings.y,
            width: size.width,
            height: size.height
        });

        return;

    }

    const step = size.width + settings.spacing;

    if (step <= 0) {
        return;
    }

    const count = Math.ceil(GAME_WIDTH / step) + 3;

    for (let i = 0; i < count; i++) {

        instances.push({

            x: settings.x + i * step,

            y: settings.y,

            width: size.width,

            height: size.height

        });

    }

}


function updateDoodadInstances(
    instances,
    settings,
    deltaTime
) {

    const sizeStep =
        instances.length > 0
            ? instances[0].width + settings.spacing
            : 0;

    for (const instance of instances) {

        instance.x -= settings.scrollSpeed * deltaTime;

    }

    if (!settings.repeat || instances.length === 0) {
        return;
    }

    if (sizeStep <= 0) {
        return;
    }

    let rightmost = Math.max(
        ...instances.map(instance => instance.x)
    );

    for (const instance of instances) {

        if (instance.x + instance.width < 0) {

            instance.x = rightmost + sizeStep;

            rightmost = instance.x;

        }

    }

}


function drawDoodadInstances(name, settings, instances) {

    for (const instance of instances) {

        const x = instance.x + settings.imageOffsetX;
        const y = instance.y + settings.imageOffsetY;

        drawAsset(
            name,
            x,
            y,
            instance.width,
            instance.height,
            gameTime
        );

    }

}


/* ============================================
   18. DOODAD MOVEMENT
   ============================================ */

function updateDoodads(deltaTime) {

    updateDoodadInstances(
        doodad1Instances,
        CONFIG.doodad1,
        deltaTime
    );

    updateDoodadInstances(
        doodad2Instances,
        CONFIG.doodad2,
        deltaTime
    );

}


function drawDoodads() {

    drawDoodadInstances(
        "doodad1",
        CONFIG.doodad1,
        doodad1Instances
    );

    drawDoodadInstances(
        "doodad2",
        CONFIG.doodad2,
        doodad2Instances
    );

}


/* ============================================
   19. RUNNER POSITIONING
   ============================================ */

function getRunnerPosition() {

    const size = getAssetSize("runner");

    const x =
        CONFIG.runner.x -
        size.width / 2 +
        CONFIG.runner.imageOffsetX;

    const y =
        runnerY -
        size.height +
        CONFIG.runner.imageOffsetY;

    return {

        x: x,

        y: y,

        width: size.width,

        height: size.height

    };

}


function drawRunner() {

    const position = getRunnerPosition();

    drawAsset(
        "runner",
        position.x,
        position.y,
        position.width,
        position.height,
        gameTime
    );

}


/* ============================================
   20. RUNNER COLLISION HITBOX
   ============================================ */

function getRunnerHitbox() {

    const position = getRunnerPosition();

    const paddingX = Math.max(
        0,
        CONFIG.runner.hitboxPaddingX
    );

    const paddingY = Math.max(
        0,
        CONFIG.runner.hitboxPaddingY
    );

    const width = Math.max(
        0,
        position.width - paddingX * 2
    );

    const height = Math.max(
        0,
        position.height - paddingY * 2
    );

    return {

        x: position.x + paddingX,

        y: position.y + paddingY,

        width: width,

        height: height

    };

}


/* ============================================
   21. OBSTACLE CREATION
   ============================================ */

function createObstacle(name) {

    const size = getAssetSize(name);

    const settings =
        name === "obstacle1"
            ? CONFIG.obstacle1
            : CONFIG.obstacle2;

    return {

        name: name,

        x: GAME_WIDTH + size.width,

        groundY: GROUND_Y + settings.groundOffset,

        width: size.width,

        height: size.height,

        passed: false

    };

}


function spawnObstacle() {

    const name =
        Math.random() < 0.5
            ? "obstacle1"
            : "obstacle2";

    obstacles.push(
        createObstacle(name)
    );

}


/* ============================================
   22. OBSTACLE POSITIONING
   ============================================ */

function getObstaclePosition(obstacle) {

    const settings =
        obstacle.name === "obstacle1"
            ? CONFIG.obstacle1
            : CONFIG.obstacle2;

    return {

        x:
            obstacle.x -
            obstacle.width / 2 +
            settings.imageOffsetX,

        y:
            obstacle.groundY -
            obstacle.height +
            settings.imageOffsetY,

        width: obstacle.width,

        height: obstacle.height

    };

}


function drawObstacles() {

    for (const obstacle of obstacles) {

        const position = getObstaclePosition(obstacle);

        drawAsset(
            obstacle.name,
            position.x,
            position.y,
            position.width,
            position.height,
            gameTime
        );

    }

}


/* ============================================
   23. OBSTACLE COLLISION HITBOXES
   ============================================ */

function getObstacleHitbox(obstacle) {

    const position = getObstaclePosition(obstacle);

    const settings =
        obstacle.name === "obstacle1"
            ? CONFIG.obstacle1
            : CONFIG.obstacle2;

    const paddingX = Math.max(
        0,
        settings.hitboxPaddingX
    );

    const paddingY = Math.max(
        0,
        settings.hitboxPaddingY
    );

    return {

        x: position.x + paddingX,

        y: position.y + paddingY,

        width: Math.max(
            0,
            position.width - paddingX * 2
        ),

        height: Math.max(
            0,
            position.height - paddingY * 2
        )

    };

}


/* ============================================
   24. HITBOX DEBUGGING
   ============================================ */

function drawHitboxes() {

    if (!CONFIG.debug.showHitboxes) {
        return;
    }

    ctx.save();

    ctx.lineWidth = CONFIG.debug.hitboxLineWidth;

    // Runner hitbox.

    const runnerBox = getRunnerHitbox();

    ctx.strokeStyle = CONFIG.debug.runnerHitboxColor;

    ctx.strokeRect(
        runnerBox.x,
        runnerBox.y,
        runnerBox.width,
        runnerBox.height
    );

    // Obstacle hitboxes.

    ctx.strokeStyle = CONFIG.debug.obstacleHitboxColor;

    for (const obstacle of obstacles) {

        const box = getObstacleHitbox(obstacle);

        ctx.strokeRect(
            box.x,
            box.y,
            box.width,
            box.height
        );

    }

    ctx.restore();

}


/* ============================================
   25. COLLISION DETECTION
   ============================================ */

function checkCollision(rectA, rectB) {

    return (

        rectA.x < rectB.x + rectB.width &&

        rectA.x + rectA.width > rectB.x &&

        rectA.y < rectB.y + rectB.height &&

        rectA.y + rectA.height > rectB.y

    );

}


function checkObstacleCollisions() {

    const runnerBox = getRunnerHitbox();

    for (const obstacle of obstacles) {

        const obstacleBox = getObstacleHitbox(obstacle);

        if (checkCollision(runnerBox, obstacleBox)) {

            endGame();

            return;

        }

    }

}


/* ============================================
   26. JUMPING PHYSICS
   ============================================ */

function jump() {

    if (gameState !== "playing") {
        return;
    }

    // Prevent double jumping.

    if (runnerY < runnerGroundY) {
        return;
    }

    runnerVelocityY = CONFIG.runner.jumpStrength;

}


function updateRunner(deltaTime) {

    runnerVelocityY +=
        CONFIG.runner.gravity * deltaTime;

    runnerY +=
        runnerVelocityY * deltaTime;

    // Keep the runner on the ground.

    if (runnerY >= runnerGroundY) {

        runnerY = runnerGroundY;

        runnerVelocityY = 0;

    }

}


/* ============================================
   27. OBSTACLE MOVEMENT
   ============================================ */

function updateObstacles(deltaTime) {

    for (const obstacle of obstacles) {

        obstacle.x -= gameSpeed * deltaTime;

        // Award points when passing an obstacle.

        if (
            !obstacle.passed &&
            obstacle.x + obstacle.width / 2 <
                CONFIG.runner.x
        ) {

            obstacle.passed = true;

            score += 10;

        }

    }

    // Remove obstacles that have left the screen.

    obstacles = obstacles.filter(
        obstacle => obstacle.x + obstacle.width > -20
    );

}


/* ============================================
   28. OBSTACLE SPAWNING AND SPACING
   ============================================ */

function calculateNextObstacleSpacing() {

    const minimum =
        CONFIG.gameplay.minObstacleSpacing;

    const maximum =
        CONFIG.gameplay.maxObstacleSpacing;

    const safeMinimum = Math.max(
        minimum,
        220
    );

    const safeMaximum = Math.max(
        safeMinimum,
        maximum
    );

    return (
        safeMinimum +
        Math.random() * (safeMaximum - safeMinimum)
    );

}


function updateObstacleSpawner(deltaTime) {

    obstacleTimer += gameSpeed * deltaTime;

    if (obstacleTimer >= nextObstacleSpacing) {

        spawnObstacle();

        obstacleTimer = 0;

        nextObstacleSpacing =
            calculateNextObstacleSpacing();

    }

}


/* ============================================
   29. DIFFICULTY PROGRESSION
   ============================================ */

function updateDifficulty(deltaTime) {

    gameSpeed +=
        CONFIG.gameplay.difficultyIncrease *
        deltaTime;

    gameSpeed = Math.min(
        gameSpeed,
        CONFIG.gameplay.maxSpeed
    );

}


/* ============================================
   30. SCORING
   ============================================ */

function updateScore(deltaTime) {

    // Score increases continuously with survival time.

    score += deltaTime * (gameSpeed / 10);

    if (score > highScore) {

        highScore = score;

    }

    updateScoreDisplay();

}


/* ============================================
   31. GAME OVER
   ============================================ */

function endGame() {

    if (gameState !== "playing") {
        return;
    }

    gameState = "gameover";

    if (score > highScore) {

        highScore = score;

    }

    saveHighScore();

    updateScoreDisplay();

    overlayTitle.textContent = "GAME OVER";

    overlayMessage.textContent =
        "The zombie outbreak has caught you!\n" +
        "Your final score: " + Math.floor(score) +
        "\nCan you survive longer next time?";

    startButton.textContent =
        startButton.dataset.restartText || "Restart Game";

    gameOverlay.style.display = "flex";

    assetStatus.textContent =
        "Game over! Your survival attempt has ended.";

    drawGame();

}


/* ============================================
   32. GAME INITIALIZATION
   ============================================ */

function resetGame() {

    score = 0;

    gameSpeed = CONFIG.gameplay.startingSpeed;

    gameTime = 0;

    backgroundOffset = 0;

    runnerGroundY = GROUND_Y + CONFIG.runner.yOffset;

    runnerY = runnerGroundY;

    runnerVelocityY = 0;

    obstacles = [];

    obstacleTimer = 0;

    nextObstacleSpacing =
        calculateNextObstacleSpacing();

    initializeDoodads();

    updateScoreDisplay();

}


function startGame() {

    if (!assetsReady) {

        assetStatus.textContent =
            "Please wait while game graphics are prepared.";

        return;

    }

    if (gameState === "playing") {
        return;
    }

    resetGame();

    gameState = "playing";

    gameOverlay.style.display = "none";

    startButton.textContent =
        startButton.dataset.restartText || "Restart Game";

    assetStatus.textContent =
        "Survive the zombie outbreak!";

    // Ensure only one animation loop is active.

    if (animationFrameId !== null) {

        cancelAnimationFrame(animationFrameId);

        animationFrameId = null;

    }

    lastFrameTime = 0;

    animationFrameId =
        requestAnimationFrame(gameLoop);

}


/* ============================================
   33. GAME UPDATE
   ============================================ */

function updateGame(deltaTime) {

    if (gameState !== "playing") {
        return;
    }

    gameTime += deltaTime;

    updateDifficulty(deltaTime);

    updateRunner(deltaTime);

    updateObstacles(deltaTime);

    updateObstacleSpawner(deltaTime);

    updateDoodads(deltaTime);

    backgroundOffset +=
        CONFIG.background.scrollSpeed *
        deltaTime;

    updateScore(deltaTime);

    checkObstacleCollisions();

}


/* ============================================
   34. GAME RENDERING
   ============================================ */

function drawGround() {

    // Draw a clear ground strip.

    ctx.fillStyle = "#252525";

    ctx.fillRect(
        0,
        GROUND_Y,
        GAME_WIDTH,
        GAME_HEIGHT - GROUND_Y
    );

    // Ground line.

    ctx.fillStyle = "#A52A2A";

    ctx.fillRect(
        0,
        GROUND_Y,
        GAME_WIDTH,
        3
    );

    // Road markings.

    ctx.fillStyle = "#D0A72C";

    const markingOffset = backgroundOffset % 150;

    for (let x = -150; x < GAME_WIDTH + 150; x += 150) {

        ctx.fillRect(
            x - markingOffset,
            GROUND_Y + 28,
            55,
            4
        );

    }

}


function drawGame() {

    ctx.clearRect(
        0,
        0,
        GAME_WIDTH,
        GAME_HEIGHT
    );

    // 1. Background.

    if (assetsReady) {

        drawBackground();

    } else {

        ctx.fillStyle = CONFIG.background.fallbackColor;

        ctx.fillRect(
            0,
            0,
            GAME_WIDTH,
            GAME_HEIGHT
        );

    }

    // 2. Ground.

    drawGround();

    if (assetsReady) {

        // 3. Decorative scenery.

        drawDoodads();

        // 4. Obstacles.

        drawObstacles();

        // 5. Runner.

        drawRunner();

        // 6. Actual collision hitboxes.

        drawHitboxes();

    }

}


/* ============================================
   35. MAIN ANIMATION LOOP
   ============================================ */

function gameLoop(timestamp) {

    if (gameState !== "playing") {

        animationFrameId = null;

        return;

    }

    if (lastFrameTime === 0) {

        lastFrameTime = timestamp;

    }

    // Delta time in seconds.
    // Limit large time jumps after tab switching.

    const deltaTime = Math.min(
        (timestamp - lastFrameTime) / 1000,
        0.033
    );

    lastFrameTime = timestamp;

    updateGame(deltaTime);

    drawGame();

    if (gameState === "playing") {

        animationFrameId =
            requestAnimationFrame(gameLoop);

    } else {

        animationFrameId = null;

    }

}


/* ============================================
   36. KEYBOARD CONTROLS
   ============================================ */

document.addEventListener("keydown", function (event) {

    if (
        event.code === "Space" ||
        event.code === "ArrowUp"
    ) {

        event.preventDefault();

        if (gameState === "playing") {

            jump();

        } else if (
            gameState === "ready" ||
            gameState === "gameover"
        ) {

            startGame();

        }

    }

});


/* ============================================
   37. MOUSE AND TOUCH CONTROLS
   ============================================ */

canvas.addEventListener("pointerdown", function (event) {

    event.preventDefault();

    if (gameState === "playing") {

        jump();

    }

});


/* ============================================
   38. START AND RESTART BUTTON
   ============================================ */

startButton.addEventListener("click", function () {

    startGame();

});


/* ============================================
   39. INITIAL GAME SCREEN
   ============================================ */

function initializeGame() {

    updateScoreDisplay();

    gameState = "ready";

    runnerGroundY = GROUND_Y + CONFIG.runner.yOffset;

    runnerY = runnerGroundY;

    overlayTitle.textContent = "ZOMBIE OUTBREAK";

    // Preserve the customizable initial message from HTML.

    overlayMessage.textContent =
        "The city is overrun by zombies! " +
        "Are you ready to fight for survival?";

    startButton.textContent =
        startButton.dataset.startText || "Start Game";

    gameOverlay.style.display = "flex";

    assetStatus.textContent =
        "Preparing the zombie apocalypse...";

    // Load images and create fallback graphics.

    loadAssets();

}


/* ============================================
   40. START THE GAME SYSTEM
   ============================================ */

initializeGame();
