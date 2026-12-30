"""Alat bersama untuk membuat model tema Tradisional Sunda di Blender."""
import math
import random
import sys

import bpy
from mathutils import Vector

FOG = (0.93, 0.80, 0.68)


def kosongkan():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    s.cycles.use_denoising = True
    s.cycles.max_bounces = 3
    s.cycles.transparent_max_bounces = 12
    s.cycles.caustics_reflective = s.cycles.caustics_refractive = False
    s.view_settings.view_transform = "Standard"
    return s


def bahan(nama, warna, warna2=None, kasar=0.55, skala=(1, 1, 1), serat=0.0, bump=0.0,
          kabut=False, pancar=0.0, tembus=0.0, acak=0.0, noise=4.0):
    """Bahan dengan dua warna, serat kayu, dan kabut jarak."""
    m = bpy.data.materials.get(nama)
    if m:
        return m
    m = bpy.data.materials.new(nama)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n["Principled BSDF"]
    out = n["Material Output"]
    b.inputs["Roughness"].default_value = kasar
    warna = (*warna, 1)
    b.inputs["Base Color"].default_value = warna
    if warna2:
        co = n.new("ShaderNodeTexCoord")
        mp = n.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = skala
        ns = n.new("ShaderNodeTexNoise")
        ns.inputs["Scale"].default_value = noise
        ns.inputs["Detail"].default_value = 5
        ns.inputs["Distortion"].default_value = serat
        rp = n.new("ShaderNodeValToRGB")
        rp.color_ramp.elements[0].color = warna
        rp.color_ramp.elements[1].color = (*warna2, 1)
        rp.color_ramp.elements[0].position = 0.36
        rp.color_ramp.elements[1].position = 0.64
        l.new(co.outputs["Object"], mp.inputs[0])
        l.new(mp.outputs[0], ns.inputs["Vector"])
        l.new(ns.outputs["Fac"], rp.inputs[0])
        warna_akhir = rp.outputs[0]
        if acak:
            info = n.new("ShaderNodeObjectInfo")
            hsv = n.new("ShaderNodeHueSaturation")
            mr = n.new("ShaderNodeMapRange")
            mr.inputs["To Min"].default_value = 1 - acak
            mr.inputs["To Max"].default_value = 1 + acak
            l.new(info.outputs["Random"], mr.inputs[0])
            l.new(mr.outputs[0], hsv.inputs["Value"])
            l.new(warna_akhir, hsv.inputs["Color"])
            warna_akhir = hsv.outputs[0]
        l.new(warna_akhir, b.inputs["Base Color"])
        if bump:
            bp = n.new("ShaderNodeBump")
            bp.inputs["Strength"].default_value = bump
            bp.inputs["Distance"].default_value = 0.02
            l.new(ns.outputs["Fac"], bp.inputs["Height"])
            l.new(bp.outputs[0], b.inputs["Normal"])
    if pancar:
        b.inputs["Emission Color"].default_value = warna
        b.inputs["Emission Strength"].default_value = pancar
    if tembus:
        b.inputs["Transmission Weight"].default_value = 0
        b.inputs["Subsurface Weight"].default_value = tembus
        b.inputs["Subsurface Radius"].default_value = (0.1, 0.08, 0.05)
    if kabut:
        cam = n.new("ShaderNodeCameraData")
        mr = n.new("ShaderNodeMapRange")
        mr.inputs["From Min"].default_value = kabut[0]
        mr.inputs["From Max"].default_value = kabut[1]
        mr.inputs["To Max"].default_value = kabut[2]
        em = n.new("ShaderNodeEmission")
        em.inputs[0].default_value = (*(kabut[3] if len(kabut) > 3 else FOG), 1)
        mx = n.new("ShaderNodeMixShader")
        l.new(cam.outputs["View Z Depth"], mr.inputs[0])
        l.new(mr.outputs[0], mx.inputs[0])
        l.new(b.outputs[0], mx.inputs[1])
        l.new(em.outputs[0], mx.inputs[2])
        l.new(mx.outputs[0], out.inputs[0])
    return m


def objek(nama, data, mat=None, loc=(0, 0, 0), rot=(0, 0, 0), sc=(1, 1, 1), induk=None):
    o = bpy.data.objects.new(nama, data)
    bpy.context.scene.collection.objects.link(o)
    o.location, o.rotation_euler, o.scale = loc, rot, sc
    if mat and data and not data.materials:
        data.materials.append(mat)
    if induk:
        o.parent = induk
    return o


def jala(nama, v, f, mat=None, halus=False, **k):
    m = bpy.data.meshes.new(nama)
    m.from_pydata(v, [], f)
    m.update()
    if halus:
        m.shade_smooth()
    return objek(nama, m, mat, **k)


_kotak = {}


def kotak(ukuran, mat, loc, rot=(0, 0, 0), bevel=0.02, induk=None):
    """Balok berujung tumpul. Ukuran yang sama memakai data yang sama."""
    kunci = (tuple(round(u, 3) for u in ukuran), mat.name, bevel)
    if kunci not in _kotak or _kotak[kunci].users == 0:
        x, y, z = (u / 2 for u in ukuran)
        v = [(sx * x, sy * y, sz * z) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]
        f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
        m = bpy.data.meshes.new("kotak")
        m.from_pydata(v, [], f)
        m.materials.append(mat)
        if bevel:
            import bmesh
            bm = bmesh.new()
            bm.from_mesh(m)
            bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=2, affect="EDGES", profile=0.5)
            bm.to_mesh(m)
            bm.free()
        _kotak[kunci] = m
    return objek("kotak", _kotak[kunci], None, loc, rot, induk=induk)


def bubut(profil, mat, loc, n=16, sc=1, induk=None):
    """Benda putar dari daftar (jari-jari, tinggi)."""
    v, f = [], []
    for r, z in profil:
        v += [(r * math.cos(a * math.tau / n), r * math.sin(a * math.tau / n), z) for a in range(n)]
    for i in range(len(profil) - 1):
        for a in range(n):
            b = (a + 1) % n
            f.append((i * n + a, i * n + b, (i + 1) * n + b, (i + 1) * n + a))
    return jala("bubut", v, f, mat, True, loc=loc, sc=(sc,) * 3, induk=induk)


def garis(nama, daftar, tebal, mat, pipih=1.0, tutup=False, res=2, **k):
    """Banyak garis timbul dalam satu objek. Tiap titik: (x, y, z, tebal 0-1)."""
    c = bpy.data.curves.new(nama, "CURVE")
    c.dimensions = "3D"
    c.bevel_depth = tebal
    c.bevel_resolution = res
    c.resolution_u = 3
    c.use_fill_caps = True
    for titik in daftar:
        s = c.splines.new("POLY")
        s.points.add(len(titik) - 1)
        for p, q in zip(s.points, titik):
            p.co = (q[0], q[1], q[2] / pipih, 1)
            p.radius = q[3]
        s.use_cyclic_u = tutup
        s.use_smooth = True
    return objek(nama, c, mat, sc=(1, 1, pipih), **k)


def papan(nama, luar, lubang, tebal, mat, bevel=0.03, **k):
    """Papan datar (bidang XY) dengan lubang."""
    c = bpy.data.curves.new(nama, "CURVE")
    c.dimensions = "2D"
    c.fill_mode = "BOTH"
    c.extrude = tebal / 2
    c.bevel_depth = bevel
    c.bevel_resolution = 2
    for p in [luar, *lubang]:
        s = c.splines.new("POLY")
        s.points.add(len(p) - 1)
        for a, b in zip(s.points, p):
            a.co = (b[0], b[1], 0, 1)
        s.use_cyclic_u = True
    return objek(nama, c, mat, **k)


# ---------------------------------------------------------------- ukiran
def dalam(p, poli):
    x, y = p
    di = False
    j = len(poli) - 1
    for i in range(len(poli)):
        xi, yi = poli[i]
        xj, yj = poli[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi:
            di = not di
        j = i
    return di


def jarak(p, poli):
    t = 1e9
    px, py = p
    for i in range(len(poli)):
        (ax, ay), (bx, by) = poli[i - 1], poli[i]
        dx, dy = bx - ax, by - ay
        d2 = dx * dx + dy * dy
        u = 0 if d2 == 0 else max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / d2))
        t = min(t, math.hypot(px - ax - u * dx, py - ay - u * dy))
    return t


def sulur(x, y, r, sudut, arah, putaran):
    """Ulir dari tepi lingkaran menuju tengah. Menyusut setelah satu putaran."""
    t = []
    n = int(34 * putaran)
    for i in range(n + 1):
        u = i / n
        a = sudut + arah * u * putaran * math.tau
        q = r * (1 - 0.84 * max(0, (u - 0.12) / 0.88) ** 1.12)
        tebal = 1.0 - 0.52 * u
        if i < 3:
            tebal *= 0.55 + 0.15 * i
        t.append((x + q * math.cos(a), y + q * math.sin(a), 0.0, tebal))
    return t


def daun_ukir(x, y, sudut, belok, panjang, lebar):
    """Daun melengkung: gemuk di tengah, lancip di ujung."""
    t = []
    a = sudut
    for i in range(12):
        u = i / 11
        t.append((x, y, 0.0, lebar * (0.25 + math.sin(math.pi * min(1, u * 1.05) ** 0.75)) * (1 if u < 0.95 else 0.4)))
        x += math.cos(a) * panjang / 11
        y += math.sin(a) * panjang / 11
        a += belok / 11
    return t


def ukiran(luar, lubang, besar, seed, z, mat, mat_terang, awal, pipih=0.8, kecil=0.2, **k):
    """
    Penuhi bidang dengan sulur. Tiap ulir menempel pada ulir sebelumnya dan
    berputar berlawanan, jadi batangnya menyambung seperti huruf S.
    """
    r = random.Random(seed)

    def longgar(p):
        if not dalam(p, luar) or any(dalam(p, h) for h in lubang):
            return -1
        return min([jarak(p, luar), *(jarak(p, h) for h in lubang)])

    def muat(p, kecuali=None):
        d = longgar(p)
        for i, c in enumerate(ulir):
            if d <= 0:
                return -1
            if i != kecuali:
                d = min(d, math.hypot(p[0] - c[0], p[1] - c[1]) - c[2])
        return d

    ulir = []  # x, y, r, sudut pangkal, arah
    for x, y in awal:
        d = min(besar, muat((x, y)))
        if d > 0:
            ulir.append((x, y, d, r.uniform(0, math.tau), r.choice((-1, 1)), None))
    batas = besar * 0.9
    while batas > besar * kecil:
        kosong = 0
        while kosong < 60:
            i = r.randrange(len(ulir))
            px, py, pr, _, pa, _ = ulir[i]
            a = r.uniform(0, math.tau)
            pas = 0
            for q in (1.0, 0.86, 0.72, 0.6, 0.5, 0.42, 0.34, 0.27, 0.2):
                q *= besar
                if q < batas:
                    break
                c = (px + (pr + q) * math.cos(a), py + (pr + q) * math.sin(a))
                if muat(c, i) >= q * 0.97:
                    pas = q
                    break
            if pas:
                ulir.append((*c, pas, a + math.pi, -pa, (px, py, pr)))
                kosong = 0
            else:
                kosong += 1
        batas *= 0.8
    batang, terang, daun, inti = [], [], [], []
    for x, y, q, a, arah, induk_ulir in ulir:
        f = q / besar
        w = 0.40 + 0.60 * f
        t = sulur(x, y, q * 0.93, a, arah, 1.75 if f > 0.55 else 1.35)
        if induk_ulir:
            # Pangkalnya menyusuri tepi ulir induk dulu, lalu berbalik arah.
            ix, iy, ir = induk_ulir
            pangkal = []
            for m in range(9):
                b = a + math.pi + arah * (1 - m / 9) * min(1.1, 0.75 * q / ir + 0.25)
                h = ir * (0.90 + 0.10 * m / 9)
                pangkal.append((ix + h * math.cos(b), iy + h * math.sin(b), 0, 0.25 + 0.07 * m))
            t = pangkal + t[1:]
        batang.append([(px, py, 0, v * w) for px, py, _, v in t])
        terang.append([(px, py, 0, v * w) for px, py, _, v in t[2:-1]])
        ex, ey, _, _ = t[-1]
        inti.append((ex, ey, q * 0.17))
        # Daun di dalam lengkung dan di sisi luar.
        for m in range(3 if f > 0.45 else 1):
            b = a + arah * (1.2 + m * 1.55)
            d = q * (0.66 - m * 0.05)
            daun.append(daun_ukir(x + d * math.cos(b), y + d * math.sin(b), b + arah * 2.1,
                                  arah * 1.3, q * 0.46, w * 0.78))
        # Daun yang menjulur dari punggung ulir.
        for m in range(5):
            b = a + arah * (0.7 + m * 1.12)
            d = q * 0.95
            daun.append(daun_ukir(x + d * math.cos(b), y + d * math.sin(b), b + arah * 1.0,
                                  arah * 1.1, q * 0.34, w * 0.62))
    # Celah yang tersisa diisi daun dan titik kecil.
    xs, ys = [p[0] for p in luar], [p[1] for p in luar]
    isi = []
    for batas in (0.30, 0.22, 0.16, 0.12, 0.085):
        for _ in range(2200):
            p = (r.uniform(min(xs), max(xs)), r.uniform(min(ys), max(ys)))
            d = muat(p)
            for x, y, q in isi:
                if d < besar * batas:
                    break
                d = min(d, math.hypot(p[0] - x, p[1] - y) - q)
            if d < besar * batas:
                continue
            isi.append((*p, d))
            dekat = min(ulir, key=lambda c: math.hypot(p[0] - c[0], p[1] - c[1]) - c[2])
            b = math.atan2(p[1] - dekat[1], p[0] - dekat[0]) + math.pi / 2 * dekat[4]
            daun.append(daun_ukir(p[0] - d * 0.9 * math.cos(b), p[1] - d * 0.9 * math.sin(b), b,
                                  dekat[4] * 0.9, d * 1.9, min(1.1, d / besar * 3.4)))
    tebal = besar * 0.15
    dasar = garis("batang", batang + daun, tebal, mat, pipih, **k)
    dasar.location.z += z
    atas = garis("terang", terang, tebal * 0.36, mat_terang, 0.7, **k)
    atas.location.z += z + tebal * pipih * 0.80
    for x, y, q in inti:
        o = bubut([(0.001, q), (q * 0.6, q * 0.8), (q, 0.1 * q), (q, -q)], mat, (x, y, z), 12, **k)
        if k.get("induk"):
            o.parent = k["induk"]
    return dasar


def lengkung(cusp, tonjol, n=26):
    """Sambung titik-titik dengan busur yang menonjol ke kiri arah jalan."""
    t = []
    for i in range(len(cusp) - 1):
        (ax, ay), (bx, by) = cusp[i], cusp[i + 1]
        b = tonjol[i] if isinstance(tonjol, (list, tuple)) else tonjol
        dx, dy = bx - ax, by - ay
        for j in range(n):
            u = j / n
            h = b * math.sin(math.pi * u) ** 0.8
            t.append((ax + dx * u - dy * h, ay + dy * u + dx * h))
    t.append(cusp[-1])
    return t


# ---------------------------------------------------------------- cahaya & kamera
def matahari(kuat, rot, warna, sudut=0.1):
    d = bpy.data.lights.new("matahari", "SUN")
    d.energy, d.color, d.angle = kuat, warna, sudut
    return objek("matahari", d, rot=rot)


def dunia(bawah, atas, kuat):
    w = bpy.data.worlds.new("dunia")
    bpy.context.scene.world = w
    w.use_nodes = True
    n, l = w.node_tree.nodes, w.node_tree.links
    co = n.new("ShaderNodeTexCoord")
    sp = n.new("ShaderNodeSeparateXYZ")
    rp = n.new("ShaderNodeValToRGB")
    e = rp.color_ramp.elements
    e[0].color, e[0].position = (*bawah, 1), 0.0
    e[1].color, e[1].position = (*atas, 1), 0.55
    l.new(co.outputs["Generated"], sp.inputs[0])
    l.new(sp.outputs["Z"], rp.inputs[0])
    l.new(rp.outputs[0], n["Background"].inputs[0])
    n["Background"].inputs[1].default_value = kuat
    return rp


def potret_datar(berkas, lebar, tinggi, px, sampel=48, pusat=(0, 0)):
    """Potret ornamen dari depan (kamera menghadap -Z) dengan latar transparan."""
    s = bpy.context.scene
    d = bpy.data.cameras.new("kamera")
    d.type = "ORTHO"
    d.ortho_scale = max(lebar, tinggi)
    s.camera = objek("kamera", d, loc=(pusat[0], pusat[1], 20))
    s.render.film_transparent = True
    s.render.resolution_x = px
    s.render.resolution_y = round(px * tinggi / lebar)
    s.cycles.samples = sampel
    s.render.filepath = berkas
    bpy.ops.render.render(write_still=True)


KAYU = dict(warna=(0.060, 0.019, 0.007), warna2=(0.125, 0.042, 0.014), kasar=0.5, bump=0.25, serat=1.2, noise=3)
UKIR = dict(warna=(0.43, 0.150, 0.030), warna2=(0.62, 0.255, 0.060), kasar=0.38, serat=0.6, noise=5)
TERANG = dict(warna=(0.86, 0.44, 0.13), kasar=0.35)
EMAS = dict(warna=(0.80, 0.42, 0.10), kasar=0.3)
KREM = dict(warna=(0.93, 0.70, 0.42), kasar=0.4)
KELUAR = sys.argv[1] if len(sys.argv) > 1 else "."
