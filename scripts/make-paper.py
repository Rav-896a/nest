# 產生 src/assets/paper.webp：可無縫拼接的舊紙紋理（中性灰，用 overlay 疊在任何底色上）
# 需要 numpy、Pillow。平常不用執行，想調整紙質時才需要。
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

N = 640
rng = np.random.default_rng(42)
freq = np.hypot(np.fft.fftfreq(N)[:, None], np.fft.fftfreq(N)[None, :]) * N

def cloud(low, high):
    """只保留特定粗細的雜訊。傅立葉雜訊天生首尾相接，所以拼接時沒有接縫。"""
    spectrum = np.fft.fft2(rng.standard_normal((N, N)))
    noise = np.fft.ifft2(spectrum * np.exp(-((freq / high) ** 2)) * (1 - np.exp(-((freq / low) ** 2)))).real
    return noise / noise.std()

def fibres(count, length, value):
    """紙纖維：畫在 3x3 的大畫布上再取中央，超出邊緣的部分會從另一側接回來。"""
    canvas = Image.new('L', (N * 3, N * 3), 0)
    draw = ImageDraw.Draw(canvas)
    for _ in range(count):
        x, y, angle = rng.uniform(0, N), rng.uniform(0, N), rng.uniform(0, 2 * np.pi)
        points = [(x, y)]
        for _ in range(int(rng.uniform(*length) / 3)):
            angle += rng.normal(0, 0.16)
            x, y = x + 3 * np.cos(angle), y + 3 * np.sin(angle)
            points.append((x, y))
        shade = int(value * rng.uniform(0.35, 1))
        for dx in (0, N, 2 * N):
            for dy in (0, N, 2 * N):
                draw.line([(px + dx, py + dy) for px, py in points], fill=shade, width=1)
    canvas = canvas.filter(ImageFilter.GaussianBlur(0.6))
    return np.asarray(canvas.crop((N, N, 2 * N, 2 * N)), float)

paper = 128 + 7 * cloud(6, 22) + 6 * cloud(40, 110) + 9 * cloud(120, 260)
paper += fibres(420, (18, 70), 38) - fibres(170, (12, 45), 42)
paper += 128 - paper.mean()
Image.fromarray(np.clip(paper, 0, 255).astype('uint8')).save('src/assets/paper.webp', quality=62, method=6)
