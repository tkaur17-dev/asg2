// =======================
// SHADERS
// =======================
console.log("FILE LOADED");

const VSHADER_SOURCE = `
attribute vec3 a_Position;
uniform mat4 u_ModelMatrix;
uniform mat4 u_GlobalRotation;

void main() {
  gl_Position = u_GlobalRotation * u_ModelMatrix * vec4(a_Position, 1.0);
}
`;

const FSHADER_SOURCE = `
  precision mediump float;
  uniform vec4 u_FragColor;
  void main() {
    gl_FragColor = u_FragColor;
  }
`;

// =======================
// GLOBAL VARIABLES
// =======================

let gl;
let a_Position;
let u_ModelMatrix;
let u_GlobalRotation;
let u_FragColor;

let gAnimalGlobalRotation = 0;
let gThighAngle = 20;
let gKneeAngle = -20;

let gAnimate = false;
let gStartTime = 0;

let gRotateX = 0;
let gRotateY = 0;
let gMouseDown = false;
let gLastX = 0;
let gLastY = 0;

let gCubeVBO = null;
let gCubeVertexCount = 36;
let gFpsLastTime = 0;
let gFpsFrames = 0;


// =======================
// MAIN
// =======================

function main() {
    console.log("MAIN CALLED");
  const canvas = document.getElementById("webgl");
  gl = canvas.getContext("webgl");
  gl.viewport(0, 0, canvas.width, canvas.height);
  
  if (!gl) {
    alert("WebGL not supported");
    return;
  }

  if (!initShaders(gl, VSHADER_SOURCE, FSHADER_SOURCE)) {
    console.log("Shader failed to initialize");
    return;
  }
  gl.useProgram(gl.program);

  
  a_Position = gl.getAttribLocation(gl.program, "a_Position");
  console.log("a_Position =", a_Position);
  u_ModelMatrix = gl.getUniformLocation(gl.program, "u_ModelMatrix");
  u_GlobalRotation = gl.getUniformLocation(gl.program, "u_GlobalRotation");
  u_FragColor = gl.getUniformLocation(gl.program, "u_FragColor");

  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0.95, 0.95, 0.95, 1);

  initCubeBuffer();
  setupUI();
  setupMouse(canvas);

  gStartTime = performance.now();
  tick();
}

// =======================
// UI
// =======================

function setupUI() {
  document.getElementById("rotSlider").oninput = e => {
    gAnimalGlobalRotation = Number(e.target.value);
    document.getElementById("rotVal").textContent = e.target.value;
  };

  document.getElementById("thighSlider").oninput = e => {
    gThighAngle = Number(e.target.value);
    document.getElementById("thighVal").textContent = e.target.value;
  };

  document.getElementById("kneeSlider").oninput = e => {
    gKneeAngle = Number(e.target.value);
    document.getElementById("kneeVal").textContent = e.target.value;
  };

  document.getElementById("animBtn").onclick = () => {
    gAnimate = !gAnimate;
    document.getElementById("animBtn").textContent =
      gAnimate ? "Animation ON" : "Animation OFF";
  };
}

// =======================
// MOUSE ROTATION
// =======================

function setupMouse(canvas) {
  canvas.onmousedown = e => {
    gMouseDown = true;
    gLastX = e.clientX;
    gLastY = e.clientY;
  };

  canvas.onmouseup = () => gMouseDown = false;

  canvas.onmousemove = e => {
    if (!gMouseDown) return;
    gRotateY += (e.clientX - gLastX) * 0.5;
    gRotateX += (e.clientY - gLastY) * 0.5;
    gLastX = e.clientX;
    gLastY = e.clientY;
  };
}

// =======================
// ANIMATION LOOP
// =======================

function tick() {
    const now = performance.now();
    const t = (now - gStartTime) / 1000;
  
    if (gAnimate) {
      gThighAngle = 30 * Math.sin(t * 2);
      gKneeAngle = -20 + 20 * Math.sin(t * 2 + 1);
    }
  
    renderScene();
  
    gFpsFrames++;
    if (now - gFpsLastTime >= 1000) {
      document.getElementById("fps").textContent = "FPS: " + gFpsFrames;
      gFpsFrames = 0;
      gFpsLastTime = now;
    }
  
    requestAnimationFrame(tick);
  }
    
  
// =======================
// RENDER
// =======================

function renderScene() {
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  
    gl.uniform4f(u_FragColor, 1, 0, 0, 1); // 🔴 REQUIRED DEFAULT COLOR
  
    gl.bindBuffer(gl.ARRAY_BUFFER, gCubeVBO);
    gl.vertexAttribPointer(a_Position, 3, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(a_Position);
  
    const globalRot = new Matrix4();
    globalRot.setIdentity();
    globalRot.rotate(gAnimalGlobalRotation + gRotateY, 0, 1, 0);
    globalRot.rotate(gRotateX, 1, 0, 0);
    gl.uniformMatrix4fv(u_GlobalRotation, false, globalRot.elements);
  
    const scaleToClip = new Matrix4();
    scaleToClip.setIdentity();
    scaleToClip.scale(0.5, 0.5, 0.5);
    gl.uniformMatrix4fv(u_ModelMatrix, false, scaleToClip.elements);
  
    drawAnimal();
    
  }
            
// =======================
// CUBE BUFFER
// =======================

function initCubeBuffer() {
    const v = new Float32Array([
      -0.5,-0.5, 0.5,   0.5,-0.5, 0.5,   0.5, 0.5, 0.5,
      -0.5,-0.5, 0.5,   0.5, 0.5, 0.5,  -0.5, 0.5, 0.5,
  
      -0.5,-0.5,-0.5,  -0.5, 0.5,-0.5,   0.5, 0.5,-0.5,
      -0.5,-0.5,-0.5,   0.5, 0.5,-0.5,   0.5,-0.5,-0.5,
  
      -0.5,-0.5,-0.5,  -0.5,-0.5, 0.5,  -0.5, 0.5, 0.5,
      -0.5,-0.5,-0.5,  -0.5, 0.5, 0.5,  -0.5, 0.5,-0.5,
  
       0.5,-0.5,-0.5,   0.5, 0.5,-0.5,   0.5, 0.5, 0.5,
       0.5,-0.5,-0.5,   0.5, 0.5, 0.5,   0.5,-0.5, 0.5,
  
      -0.5, 0.5,-0.5,  -0.5, 0.5, 0.5,   0.5, 0.5, 0.5,
      -0.5, 0.5,-0.5,   0.5, 0.5, 0.5,   0.5, 0.5,-0.5,
  
      -0.5,-0.5,-0.5,   0.5,-0.5,-0.5,   0.5,-0.5, 0.5,
      -0.5,-0.5,-0.5,   0.5,-0.5, 0.5,  -0.5,-0.5, 0.5
    ]);
  
    gCubeVBO = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, gCubeVBO);
    gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
  
    // 🔴 THIS WAS MISSING
    gl.vertexAttribPointer(a_Position, 3, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(a_Position);
  }
  
// =======================
// DRAW CUBE
// =======================

function drawCube(M, c) {
    gl.bindBuffer(gl.ARRAY_BUFFER, gCubeVBO);
  
    gl.vertexAttribPointer(
      a_Position,
      3,
      gl.FLOAT,
      false,
      0,
      0
    );
    gl.enableVertexAttribArray(a_Position);
  
    gl.uniformMatrix4fv(u_ModelMatrix, false, M.elements);
    gl.uniform4f(u_FragColor, c[0], c[1], c[2], c[3]);
  
    gl.drawArrays(gl.TRIANGLES, 0, gCubeVertexCount);
  }
  
// =======================
// BIRD
// =======================

function drawAnimal() {
  const yellow = [1, 0.9, 0.1, 1];
  const white = [1, 1, 1, 1];
  const orange = [1, 0.55, 0.1, 1];

  const base = new Matrix4();
  base.setIdentity();
  base.translate(0, -0.1, 0);

  const body = new Matrix4(base);
  body.scale(0.65, 0.4, 0.45);
  drawCube(body, yellow);

  const belly = new Matrix4(base);
  belly.translate(0.12, -0.02, 0);
  belly.scale(0.35, 0.26, 0.3);
  drawCube(belly, white);

  const headFrame = new Matrix4(base);
  headFrame.translate(0.42, 0.26, 0);

  const head = new Matrix4(headFrame);
  head.scale(0.28, 0.24, 0.24);
  drawCube(head, yellow);
  
  const eyeColor = [0, 0, 0, 1];

  const eyeL = new Matrix4(headFrame);
  eyeL.translate(0.12, 0.05, 0.11);
  eyeL.scale(0.04, 0.04, 0.04);
  drawCube(eyeL, eyeColor);
  
  const eyeR = new Matrix4(headFrame);
  eyeR.translate(0.12, 0.05, -0.11);
  eyeR.scale(0.04, 0.04, 0.04);
  drawCube(eyeR, eyeColor);
  

  const beak = new Matrix4(headFrame);
  beak.translate(0.22, 0, 0);
  beak.scale(0.16, 0.08, 0.1);
  drawCube(beak, orange);

  drawLegChain(base, 0.05, -0.12, 0.12, orange);
  drawLegChain(base, -0.15, -0.12, -0.12, orange);

}

function drawLegChain(base, x, y, z, c) {
    const thighLen = 0.16;
    const calfLen = 0.16;
  
    const thighFrame = new Matrix4(base);
    thighFrame.translate(x, y, z);
    thighFrame.rotate(gThighAngle, 1, 0, 0);
  
    const thigh = new Matrix4(thighFrame);
    thigh.translate(0, -thighLen / 2, 0);
    thigh.scale(0.07, thighLen, 0.07);
    drawCube(thigh, c);
  
    const calfFrame = new Matrix4(thighFrame);
    calfFrame.translate(0, -thighLen, 0);
    calfFrame.rotate(gKneeAngle, 1, 0, 0);
  
    const calf = new Matrix4(calfFrame);
    calf.translate(0, -calfLen / 2, 0);
    calf.scale(0.06, calfLen, 0.06);
    drawCube(calf, c);
  
    const foot = new Matrix4(calfFrame);
    foot.translate(0.08, -calfLen, 0);
    foot.scale(0.16, 0.04, 0.12);
    drawCube(foot, c);
    }  
