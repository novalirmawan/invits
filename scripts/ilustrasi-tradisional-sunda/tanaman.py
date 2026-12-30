"""Bunga, daun, pohon, dan padi."""
from alat import *


def _daun(p, l, lipat=0.18, n=6, turun=0.25):
    """Daun: dua sisi melipat di tulang tengah, ujungnya merunduk."""
    v, f = [], []
    for i in range(n + 1):
        u = i / n
        w = l * math.sin(math.pi * min(0.985, u * 0.93 + 0.045)) ** 0.8
        y, z = p * u, -turun * p * u * u
        v += [(-w, y, z + lipat * w), (0, y, z), (w, y, z + lipat * w)]
    for i in range(n):
        a = i * 3
        f += [(a, a + 1, a + 4, a + 3), (a + 1, a + 2, a + 5, a + 4)]
    return v, f


def gabung(bagian):
    """Satukan (titik, sisi, matriks) menjadi satu jala."""
    v, f = [], []
    for bv, bf, m in bagian:
        k = len(v)
        v += [tuple(m @ Vector(p)) for p in bv]
        f += [tuple(i + k for i in q) for q in bf]
    return v, f


from mathutils import Euler, Matrix  # noqa: E402


def letak(loc, rot, s=1):
    return Matrix.LocRotScale(Vector(loc), Euler(rot), Vector((s, s, s)))


HIJAU = ((0.035, 0.13, 0.018), (0.12, 0.30, 0.035))


def bahan_daun(nama="daun", kabut=False):
    return bahan(nama, *HIJAU, kasar=0.42, noise=2.5, acak=0.35, tembus=0.15, kabut=kabut)


def bahan_kelopak():
    """Putih gading dengan pusat kuning."""
    m = bpy.data.materials.get("kelopak")
    if m:
        return m
    m = bahan("kelopak", (1, 0.96, 0.88), kasar=0.5, tembus=0.25)
    n, l = m.node_tree.nodes, m.node_tree.links
    co, ln, rp = n.new("ShaderNodeTexCoord"), n.new("ShaderNodeVectorMath"), n.new("ShaderNodeValToRGB")
    ln.operation = "LENGTH"
    e = rp.color_ramp.elements
    e[0].color, e[0].position = (0.95, 0.42, 0.03, 1), 0.10
    e[1].color, e[1].position = (1, 0.95, 0.86, 1), 0.52
    t = e.new(0.28)
    t.color = (1, 0.74, 0.22, 1)
    l.new(co.outputs["Object"], ln.inputs[0])
    l.new(ln.outputs["Value"], rp.inputs[0])
    l.new(rp.outputs[0], n["Principled BSDF"].inputs["Base Color"])
    return m


_simpan = {}


def data_bunga(kuncup=0.0):
    """Kamboja: lima kelopak yang saling menindih. Jari-jarinya sekitar 1."""
    k = f"bunga{kuncup}"
    if k in _simpan:
        return _simpan[k]
    v, f = [], []
    for i in range(5):
        a = i * math.tau / 5
        m = Matrix.Rotation(a, 4, "Z") @ Matrix.Rotation(0.42 + kuncup, 4, "X") @ Matrix.Rotation(0.34, 4, "Y")
        bv, bf = [], []
        n = 9
        for y in range(n + 1):
            u = y / n
            w = 0.46 * (math.sin(math.pi * min(0.97, u * 0.86 + 0.06)) ** 0.75) * (0.55 + 0.6 * u)
            for x in range(-3, 4):
                s = x / 3
                bv.append((w * s, 1.02 * u, 0.10 * s * s + 0.16 * u - 0.34 * u * u * u + 0.05 * s * u))
        for y in range(n):
            for x in range(6):
                q = y * 7 + x
                bf.append((q, q + 1, q + 8, q + 7))
        o = len(v)
        v += [tuple(m @ Vector(p)) for p in bv]
        f += [tuple(j + o for j in q) for q in bf]
    me = bpy.data.meshes.new(k)
    me.from_pydata(v, [], f)
    me.shade_smooth()
    me.materials.append(bahan_kelopak())
    _simpan[k] = me
    return me


def data_daun(mat, p=1.0, l=0.24):
    k = (mat.name, p, l)
    if k not in _simpan:
        me = bpy.data.meshes.new("daun")
        me.from_pydata(*_daun(p, l, 0.22, 8), [])if False else me.from_pydata(_daun(p, l, 0.22, 8)[0], [], _daun(p, l, 0.22, 8)[1])
        me.shade_smooth()
        me.materials.append(mat)
        _simpan[k] = me
    return _simpan[k]


def rangkaian(loc, besar, seed, bunga=7, daun=16, mat=None, atas=True):
    """Gundukan bunga dan daun menghadap ke atas (atau ke kamera)."""
    r = random.Random(seed)
    mat = mat or bahan_daun()
    p = bpy.data.objects.new("rangkaian", None)
    bpy.context.scene.collection.objects.link(p)
    p.location, p.scale = loc, (besar,) * 3
    if not atas:
        p.rotation_euler = (math.radians(75), 0, 0)
    for i in range(daun):
        a = i * 2.4 + r.uniform(-0.3, 0.3)
        objek("d", data_daun(mat, 1.0, 0.25), loc=(0.35 * math.cos(a), 0.35 * math.sin(a), 0.1),
              rot=(r.uniform(-0.1, 0.75), r.uniform(-0.3, 0.3), a - math.pi / 2), sc=(r.uniform(0.75, 1.15),) * 3, induk=p)
    for i in range(bunga):
        a, q = i * 2.4, 0.72 * math.sqrt(i / max(1, bunga - 1))
        objek("b", data_bunga(), loc=(q * math.cos(a), q * math.sin(a), 0.62 - 0.55 * q * q + r.uniform(0, 0.08)),
              rot=(-q * 0.95 * math.sin(a) * -1 * -1, q * 0.95 * math.cos(a), r.uniform(0, 6)), sc=(r.uniform(0.36, 0.46),) * 3, induk=p)
    return p


def data_pohon(seed, mat_daun, mat_batang, jumlah=2600, tinggi=6.0):
    r = random.Random(seed)
    gumpal = []
    for i in range(11):
        a, d = r.uniform(0, math.tau), r.uniform(0.2, 2.3)
        gumpal.append((d * math.cos(a), d * math.sin(a), tinggi * 0.62 + r.uniform(-0.6, 1.9) - d * 0.35, r.uniform(0.9, 1.5)))
    bagian = []
    d = _daun(0.44, 0.13, 0.15, 2)
    for i in range(jumlah):
        x, y, z, q = gumpal[i % len(gumpal)]
        n = Vector((r.gauss(0, 1), r.gauss(0, 1), abs(r.gauss(0, 1)) * 0.9 - 0.15)).normalized()
        p = Vector((x, y, z)) + n * q * r.uniform(0.72, 1.05)
        bagian.append((*d, letak(p, (r.uniform(-0.6, 0.4), r.uniform(-0.5, 0.5), math.atan2(n.y, n.x) - math.pi / 2), r.uniform(0.8, 1.3))))
    v, f = gabung(bagian)
    me = bpy.data.meshes.new("tajuk")
    me.from_pydata(v, [], f)
    me.materials.append(mat_daun)
    me.materials.append(mat_batang)
    k = len(v)
    # Batang dan beberapa cabang disatukan ke jala yang sama.
    bv, bf = list(v), list(f)
    for ax, ay, az, bx, by, bz, t in [(0, 0, 0, 0.1, 0, tinggi * 0.55, 0.2)] + [
            (0.05, 0, tinggi * 0.36, g[0] * 0.8, g[1] * 0.8, g[2], 0.08) for g in gumpal[:6]]:
        o = len(bv)
        for (cx, cy, cz, q) in ((ax, ay, az, t), (bx, by, bz, t * 0.45)):
            bv += [(cx + q * math.cos(i * math.tau / 7), cy + q * math.sin(i * math.tau / 7), cz) for i in range(7)]
        bf += [(o + i, o + (i + 1) % 7, o + 7 + (i + 1) % 7, o + 7 + i) for i in range(7)]
    n = len(f)
    me2 = bpy.data.meshes.new("pohon")
    me2.from_pydata(bv, [], bf)
    me2.materials.append(mat_daun)
    me2.materials.append(mat_batang)
    for i, p in enumerate(me2.polygons):
        p.material_index = 0 if i < n else 1
        p.use_smooth = True
    return me2


def data_kelapa(seed, mat_daun, mat_batang, tinggi=9.0):
    r = random.Random(seed)
    v, f, idx = [], [], []
    m = 14
    lengkung_x = r.uniform(0.6, 1.4) * r.choice((-1, 1))
    for i in range(m + 1):
        u = i / m
        q = 0.17 * (1 - 0.45 * u) * (1.12 if i % 2 else 1)
        v += [(lengkung_x * u * u + q * math.cos(a * math.tau / 7), q * math.sin(a * math.tau / 7), tinggi * u) for a in range(7)]
    for i in range(m):
        for a in range(7):
            f.append((i * 7 + a, i * 7 + (a + 1) % 7, (i + 1) * 7 + (a + 1) % 7, (i + 1) * 7 + a))
            idx.append(1)
    puncak = Vector((lengkung_x, 0, tinggi))
    for i in range(17):
        a = i * 2.4 + r.uniform(-0.2, 0.2)
        naik = r.uniform(-0.25, 0.95)
        p = puncak.copy()
        arah = Vector((math.cos(a), math.sin(a), naik)).normalized()
        for j in range(20):
            samping = Vector((-math.sin(a), math.cos(a), 0))
            u = j / 19
            pj = 0.95 * math.sin(math.pi * (0.12 + 0.82 * u))
            for s in (-1, 1):
                k = len(v)
                ujung = p + samping * s * pj * 0.85 + arah * pj * 0.5 + Vector((0, 0, -0.42 * pj))
                v += [tuple(p), tuple(p + arah * 0.13), tuple(ujung)]
                f.append((k, k + 1, k + 2))
                idx.append(0)
            p += arah * 0.17
            arah = (arah + Vector((0, 0, -0.085))).normalized()
    me = bpy.data.meshes.new("kelapa")
    me.from_pydata(v, [], f)
    me.materials.append(mat_daun)
    me.materials.append(mat_batang)
    for p, i in zip(me.polygons, idx):
        p.material_index = i
    return me


def data_padi(seed, mat):
    r = random.Random(seed)
    v, f = [], []
    for i in range(15):
        a, t, c = r.uniform(0, math.tau), r.uniform(0.45, 0.8), r.uniform(0.1, 0.34)
        x, y = 0.07 * math.cos(a), 0.07 * math.sin(a)
        dx, dy, sx, sy = math.cos(a), math.sin(a), -math.sin(a) * 0.022, math.cos(a) * 0.022
        k = len(v)
        for u in (0, 0.5, 0.8, 1):
            w = 1 - u * 0.85
            px, py, pz = x + dx * c * u * u, y + dy * c * u * u, t * (u - 0.22 * u ** 3)
            v += [(px - sx * w, py - sy * w, pz), (px + sx * w, py + sy * w, pz)]
        f += [(k + j, k + j + 1, k + j + 3, k + j + 2) for j in (0, 2, 4)]
    me = bpy.data.meshes.new("padi")
    me.from_pydata(v, [], f)
    me.materials.append(mat)
    return me


def tebar(nama, titik, data, sc=1.0):
    """Salin satu jala ke banyak titik tanpa menambah berat adegan."""
    induk = jala(nama, titik, [])
    induk.instance_type = "VERTS"
    o = objek(nama + "-isi", data, sc=(sc,) * 3, induk=induk)
    return o
