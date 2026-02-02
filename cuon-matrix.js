// cuon-matrix.js
// Matrix4 class for WebGL programming

var Matrix4 = function(opt_src) {
    var i, s, d;
    if (opt_src && typeof opt_src === 'object' && opt_src.hasOwnProperty('elements')) {
      s = opt_src.elements;
      d = new Float32Array(16);
      for (i = 0; i < 16; ++i) {
        d[i] = s[i];
      }
      this.elements = d;
    } else {
      this.elements = new Float32Array([
        1, 0, 0, 0,
        0, 1, 0, 0,
        0, 0, 1, 0,
        0, 0, 0, 1
      ]);
    }
  };
  
  Matrix4.prototype.setIdentity = function() {
    var e = this.elements;
    e[0] = 1; e[4] = 0; e[8]  = 0; e[12] = 0;
    e[1] = 0; e[5] = 1; e[9]  = 0; e[13] = 0;
    e[2] = 0; e[6] = 0; e[10] = 1; e[14] = 0;
    e[3] = 0; e[7] = 0; e[11] = 0; e[15] = 1;
    return this;
  };
  
  Matrix4.prototype.set = function(src) {
    var i, s, d;
    s = src.elements;
    d = this.elements;
    if (s === d) return;
    for (i = 0; i < 16; ++i) {
      d[i] = s[i];
    }
    return this;
  };
  
  Matrix4.prototype.multiply = function(other) {
    var a = this.elements;
    var b = other.elements;
    var e = new Float32Array(16);
    var i, ai0, ai1, ai2, ai3;
    for (i = 0; i < 4; i++) {
      ai0 = a[i]; ai1 = a[i + 4]; ai2 = a[i + 8]; ai3 = a[i + 12];
      e[i]      = ai0 * b[0] + ai1 * b[1] + ai2 * b[2] + ai3 * b[3];
      e[i + 4]  = ai0 * b[4] + ai1 * b[5] + ai2 * b[6] + ai3 * b[7];
      e[i + 8]  = ai0 * b[8] + ai1 * b[9] + ai2 * b[10] + ai3 * b[11];
      e[i + 12] = ai0 * b[12] + ai1 * b[13] + ai2 * b[14] + ai3 * b[15];
    }
    this.elements = e;
    return this;
  };
  
  Matrix4.prototype.translate = function(x, y, z) {
    var e = this.elements;
    e[12] += e[0] * x + e[4] * y + e[8]  * z;
    e[13] += e[1] * x + e[5] * y + e[9]  * z;
    e[14] += e[2] * x + e[6] * y + e[10] * z;
    e[15] += e[3] * x + e[7] * y + e[11] * z;
    return this;
  };
  
  Matrix4.prototype.scale = function(x, y, z) {
    var e = this.elements;
    e[0] *= x; e[4] *= y; e[8]  *= z;
    e[1] *= x; e[5] *= y; e[9]  *= z;
    e[2] *= x; e[6] *= y; e[10] *= z;
    e[3] *= x; e[7] *= y; e[11] *= z;
    return this;
  };
  
  Matrix4.prototype.rotate = function(angle, x, y, z) {
    var rad = Math.PI * angle / 180.0;
    var s = Math.sin(rad);
    var c = Math.cos(rad);
  
    var len = Math.sqrt(x*x + y*y + z*z);
    if (len !== 1) {
      var rlen = 1 / len;
      x *= rlen;
      y *= rlen;
      z *= rlen;
    }
  
    var nc = 1 - c;
    var r = new Matrix4();
    var e = r.elements;
  
    e[0] = x*x*nc + c;
    e[1] = x*y*nc + z*s;
    e[2] = x*z*nc - y*s;
    e[4] = y*x*nc - z*s;
    e[5] = y*y*nc + c;
    e[6] = y*z*nc + x*s;
    e[8] = z*x*nc + y*s;
    e[9] = z*y*nc - x*s;
    e[10] = z*z*nc + c;
  
    return this.multiply(r);
  };
  