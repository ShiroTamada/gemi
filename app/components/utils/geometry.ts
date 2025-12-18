


export const createSphereParticles = (count: number, radius: number) => {
  const positions: number[] = [];
  
  for (let i = 0; i < count; i++) {
    // Thuật toán Fibonacci Sphere để phân bố đều các điểm
    const phi = Math.acos(-1 + (2 * i) / count);
    const theta = Math.sqrt(count * Math.PI) * phi;

    const x = radius * Math.cos(theta) * Math.sin(phi);
    const y = radius * Math.sin(theta) * Math.sin(phi);
    const z = radius * Math.cos(phi);

    // Thêm jitter (nhiễu)
    const jitter = 0.5;
    const jx = x + (Math.random() - 0.5) * jitter;
    const jy = y + (Math.random() - 0.5) * jitter;
    const jz = z + (Math.random() - 0.5) * jitter;

    positions.push(jx, jy, jz);
  }

  return new Float32Array(positions);
};

export const createHeartParticles = (count: number, scale: number) => {
  const positions: number[] = [];
  const colors: number[] = [];
  
  // Rejection sampling for heart volume
  // Equation: (x^2 + 9/4y^2 + z^2 - 1)^3 - x^2z^3 - 9/80y^2z^3 <= 0
  let i = 0;
  while (i < count) {
    let x, y, z;
    
    // 50% chance for dense core (Gaussian-ish via multiple randoms), 50% uniform
    if (Math.random() < 0.5) {
      // Core: centered, smaller spread
      x = (Math.random() - 0.5) * 1.5;
      y = (Math.random() - 0.5) * 1.5;
      z = (Math.random() - 0.5) * 1.5;
    } else {
       // Outer: uniform spread
       x = (Math.random() - 0.5) * 3;
       y = (Math.random() - 0.5) * 3;
       z = (Math.random() - 0.5) * 3;
    }

    // Heart formula check
    const a = x * x + (9/4) * y * y + z * z - 1;
    if (a * a * a - x * x * z * z * z - (9/80) * y * y * z * z * z <= 0) {
       const jitter = 0.1;
       const jx = (x + (Math.random() - 0.5) * jitter) * scale;
       const jy = (y + (Math.random() - 0.5) * jitter) * scale;
       const jz = (z + (Math.random() - 0.5) * jitter) * scale;
       
       positions.push(jx, jy, jz);

       // Color logic relative to distance from center
       const dist = Math.sqrt(x*x + y*y + z*z);
       // Core (dist near 0) -> Bright/White/Orange
       // Outer (dist near 1.5) -> Red/Pink/Dark
       
       // Normalized distance approx 0 to 1.5
       const nDist = Math.min(dist / 1.2, 1); 
       
       // Mix colors based on distance
       // Core: #ffaa88 (light orange/pink) -> Outer: #ff0044 (deep red)
       const r = 1.0; // Always red dominant
       const g = Math.max(0, 0.6 * (1 - nDist)); // Green fades out
       const b = Math.max(0, 0.4 * (1 - nDist)); // Blue fades out
       
       colors.push(r, g, b);
       
       i++;
    }
  }

  return {
    positions: new Float32Array(positions),
    colors: new Float32Array(colors)
  };
};