#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif do ARA 101 com PIL,
refletindo a UI real: preto, verde-lima neon, cartões grandes
arredondados, pílulas de etapas e números enormes."""
import os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
FONTE = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONTE_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
LIMA = (163, 230, 53)
LIMA_CLARO = (217, 249, 157)

def f(tam, negrito=False):
    return ImageFont.truetype(FONTE_B if negrito else FONTE, tam)

CARTOES = [
    ("Listar quem vai (30 pessoas)", "DECOMPOSIÇÃO", ""),
    ("Fechar o orçamento por pessoa", "ABSTRAÇÃO", "depende de: Listar quem vai"),
    ("Cardápio pelo padrão das festas passadas", "PADRÕES", "depende de: Fechar o orçamento"),
    ("Comprar comida e bebida na quantidade certa", "ALGORITMO", "depende de: Cardápio"),
]

def cena(nota, destaque, w=1200, h=675):
    img = Image.new("RGB", (w, h), (5, 5, 5))
    d = ImageDraw.Draw(img, "RGBA")
    for (cx, cy, r) in [(w - 60, -60, 380), (40, h + 40, 340)]:
        for rr in range(r, 0, -16):
            d.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=(101, 163, 13, 9))
    d.text((70, 44), "ARA 101 · FUNDAMENTOS & APRENDIZADO", font=f(15, True), fill=LIMA)
    d.text((70, 92), "Pensamento ", font=f(50, True), fill=(247, 254, 231), anchor="lm")
    largura = d.textlength("Pensamento ", font=f(50, True))
    d.text((70 + largura, 92), "Computacional", font=f(50, True), fill=LIMA, anchor="lm")
    # pílulas de etapas
    x = 70
    for i, etapa in enumerate(["1 Decompor", "2 Ver padrões", "3 Abstrair", "4 Montar o algoritmo"]):
        larg = d.textlength(etapa, font=f(16, True)) + 40
        d.rounded_rectangle([x, 132, x + larg, 172], 20, fill=(163, 230, 53, 18),
                            outline=LIMA + (150,), width=2)
        d.text((x + larg / 2, 152), etapa, font=f(16, True), fill=LIMA_CLARO, anchor="mm")
        x += larg + 12
    # cartão nota enorme
    d.rounded_rectangle([70, 200, 380, 615], 30, fill=(255, 255, 255, 12), outline=LIMA + (90,), width=2)
    d.text((98, 232), "NOTA DA SUA ORDEM", font=f(15, True), fill=LIMA)
    d.text((98, 330), nota, font=f(120, True), fill=LIMA, anchor="lm")
    d.text((98, 408), "8 de 8 dependências respeitadas" if nota == "100" else "arraste os cartões e confira",
           font=f(16), fill=(201, 201, 168))
    for i, (rot, val) in enumerate([("Cartões", "8"), ("Dependências", "8"),
                                    ("Pilares cobertos", "4/4"), ("Onde roda", "127.0.0.1:1010")]):
        y = 462 + i * 38
        d.line([(98, y - 14), (352, y - 14)], fill=(255, 255, 255, 40))
        d.text((98, y), rot, font=f(16), fill=(231, 231, 201))
        d.text((352, y), val, font=f(17, True), fill="white", anchor="ra")
    # cartão lista
    d.rounded_rectangle([410, 200, 1130, 615], 30, fill=(255, 255, 255, 12), outline=LIMA + (90,), width=2)
    d.text((442, 232), "DECOMPONHA E ORDENE", font=f(15, True), fill=LIMA)
    d.text((442, 268), "Organizar a festa da turma", font=f(27, True), fill=(247, 254, 231))
    for i, (titulo, chip, dep) in enumerate(CARTOES):
        y = 312 + i * 74
        borda = LIMA + (255,) if i == destaque else LIMA + (110,)
        d.rounded_rectangle([442, y, 1098, y + 62], 20, fill=(163, 230, 53, 26), outline=borda, width=2)
        d.text((478, y + 31), str(i + 1), font=f(30, True), fill=LIMA, anchor="mm")
        d.text((512, y + (22 if dep else 31)), titulo, font=f(17, True), fill=(247, 254, 231), anchor="lm")
        if dep:
            d.text((512, y + 45), dep, font=f(13), fill=(163, 163, 128), anchor="lm")
        larg_chip = d.textlength(chip, font=f(12, True)) + 26
        d.rounded_rectangle([1082 - larg_chip, y + 16, 1082, y + 46], 15, fill=LIMA)
        d.text((1082 - larg_chip / 2, y + 31), chip, font=f(12, True), fill=(26, 46, 5), anchor="mm")
    return img

def main():
    os.makedirs(os.path.join(ROOT, "assets"), exist_ok=True)
    cena("100", 3).save(os.path.join(ROOT, "assets", "print.png"))
    quadros = [cena("–", 0), cena("–", 1), cena("–", 2), cena("–", 3), cena("100", 3), cena("100", 3)]
    quadros[0].save(os.path.join(ROOT, "assets", "demo.gif"), save_all=True,
                    append_images=quadros[1:], duration=[650, 500, 500, 500, 1500, 400], loop=0)
    print("print.png e demo.gif gerados")

if __name__ == "__main__":
    main()
