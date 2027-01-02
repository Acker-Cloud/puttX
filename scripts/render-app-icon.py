"""render-app-icon: the iPhone's app icon, the X of PuttX in gold on mown turf with the ball on its crossing, in three looks:

     ios/PuttX/Assets.xcassets/AppIcon.appiconset/icon-1024.png         on the turf, nothing see-through
                                                  icon-1024-dark.png    the X and the ball alone: iOS puts its own dark behind them
                                                  icon-1024-tinted.png  the same in greys on black: iOS colours it

   The X is the one of docs/icons/icon.svg. A one-off asset tool, and Blender is not a dependency of anything else.
   Usage: blender -b -P scripts/render-app-icon.py [-- --size 256 --samples 32 --out /some/folder]   (small and quick, to look at) """
import bpy, math, os, sys
import numpy as np
from mathutils import Vector

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
opt = lambda name, other: args[args.index(name) + 1] if name in args else other
OUT = opt('--out', os.path.join(os.path.dirname(os.path.abspath(__file__)), '../ios/PuttX/Assets.xcassets/AppIcon.appiconset'))
SIZE, SAMPLES = int(opt('--size', 1024)), int(opt('--samples', 192))

bpy.ops.wm.read_factory_settings(use_empty=True)
scene, rng = bpy.context.scene, np.random.default_rng(7)


def linear(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1]


def material(name, color, rough, coat=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = linear(color); b.inputs['Roughness'].default_value = rough
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .06
    return m, m.node_tree, b


def add(name, data, m=None):
    o = bpy.data.objects.new(name, data); scene.collection.objects.link(o)
    if m: data.materials.append(m)
    return o


def turf(half=1.9, blades=900000, tall=.05, stripe=.52):
    """real blades, mown in stripes of two greens, one dark stripe down the middle"""
    at = rng.uniform(-half, half, (blades, 2)); turn = rng.uniform(0, 2 * math.pi, blades)
    side = np.stack([np.cos(turn), np.sin(turn)], 1) * .0035
    v = np.zeros((blades, 3, 3)); v[:, 0, :2] = at - side; v[:, 1, :2] = at + side
    v[:, 2, :2] = at + rng.normal(0, .35, (blades, 2)) * tall; v[:, 2, 2] = tall * rng.uniform(.55, 1.15, blades)
    d = bpy.data.meshes.new('turf'); n = blades * 3
    d.vertices.add(n); d.vertices.foreach_set('co', v.ravel()); d.loops.add(n); d.loops.foreach_set('vertex_index', np.arange(n))
    d.polygons.add(blades); d.polygons.foreach_set('loop_start', np.arange(blades) * 3); d.update(calc_edges=True)
    light = np.clip((np.floor(at[:, 0] / stripe + .5) % 2) * .8 + .1 + rng.normal(0, .12, blades), 0, 1)
    a, b = np.array(linear('#2FB84C')), np.array(linear('#7BF070')); c = np.repeat(a + (b - a) * light[:, None], 3, 0)
    c[0::3, :3] *= .55; c[1::3, :3] *= .55; c[2::3, :3] *= 1.35   # dark at the root, light at the tip
    d.color_attributes.new('green', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', c.ravel())
    m, t, s = material('turf', '#40A030', .6); k = t.nodes.new('ShaderNodeVertexColor'); k.layer_name = 'green'
    t.links.new(k.outputs['Color'], s.inputs['Base Color']); s.inputs['Specular IOR Level'].default_value = .25
    soil = bpy.data.meshes.new('soil'); soil.from_pydata([(-3, -3, 0), (3, -3, 0), (3, 3, 0), (-3, 3, 0)], [], [(0, 1, 2, 3)])
    return [add('turf', d, m), add('soil', soil, material('soil', '#1D6B2A', 1)[0])]


def the_x(wide=1.27, deep=.34, soft=.065):
    """the two bars of docs/icons/icon.svg as one outline, lit from light gold at the top to deep gold at the foot"""
    def meet(p, q):
        (x1, y1), (x2, y2) = p; (x3, y3), (x4, y4) = q
        t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / ((x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4))
        return x1 + t * (x2 - x1), y1 + t * (y2 - y1)
    l1, r1 = ((252, 212), (560, 812)), ((464, 212), (772, 812)); l2, r2 = ((620, 212), (192, 812)), ((832, 212), (404, 812))
    outline = [l1[0], r1[0], meet(r1, l2), l2[0], r2[0], meet(r2, r1), r1[1], l1[1], meet(l1, r2), r2[1], l2[1], meet(l2, l1)]
    c = bpy.data.curves.new('x', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'
    s = c.splines.new('POLY'); s.points.add(len(outline) - 1); s.use_cyclic_u = True
    for p, (x, y) in zip(s.points, outline): p.co = ((x - 512) / 512 * wide, (512 - y) / 512 * wide, 0, 1)
    c.extrude = deep / 2; c.bevel_depth = soft; c.bevel_resolution = 8; c.offset = -soft
    m, t, b = material('gold', '#FFC83D', .3, .55); g = t.nodes.new('ShaderNodeTexCoord'); x = t.nodes.new('ShaderNodeSeparateXYZ'); r = t.nodes.new('ShaderNodeValToRGB')
    t.links.new(g.outputs['Generated'], x.inputs[0]); t.links.new(x.outputs['Y'], r.inputs[0]); t.links.new(r.outputs[0], b.inputs['Base Color'])
    r.color_ramp.elements[0].color = linear('#FFAE0C'); r.color_ramp.elements[1].color = linear('#FFD23C')
    add('x', c, m).location.z = .2


def the_ball(at, radius=.41, dimples=170, deep=.055):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=8, radius=1, location=at, rotation=(.5, .3, .2)); o = bpy.context.object; d = o.data
    p = np.empty(len(d.vertices) * 3); d.vertices.foreach_get('co', p); p = p.reshape(-1, 3); p /= np.linalg.norm(p, axis=1)[:, None]
    i = np.arange(dimples); z = 1 - 2 * (i + .5) / dimples; t = i * math.pi * (3 - 5 ** .5); q = np.sqrt(1 - z * z)
    near = np.full(len(p), 9.)
    for c in np.stack([np.cos(t) * q, np.sin(t) * q, z], 1): near = np.minimum(near, np.linalg.norm(p - c, axis=1))
    s = np.clip(near / (1.6 / math.sqrt(dimples)), 0, 1); rim = np.clip((1 - s) / .12, 0, 1)
    p *= (1 - deep * (1 - s * s) * rim * rim * (3 - 2 * rim))[:, None] * radius
    d.vertices.foreach_set('co', p.ravel()); d.polygons.foreach_set('use_smooth', [True] * len(d.polygons)); d.update()
    m, _, b = material('ball', '#FBFBF8', .28, .6); b.inputs['Subsurface Weight'].default_value = .05; b.inputs['Subsurface Radius'].default_value = (.1, .1, .1)
    d.materials.append(m)


def aim(o, at, to):
    o.location = at; o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat('-Z', 'Y').to_euler()


def light():
    """a low sun from the upper left, a soft lamp beside it, and a sky. Returns what shines up from below"""
    s = bpy.data.lights.new('sun', 'SUN'); s.energy = 3.4; s.angle = .05; s.color = linear('#FFF2DC')[:3]; aim(add('sun', s), (0, 0, 0), (.5, -.65, -1))
    a = bpy.data.lights.new('lamp', 'AREA'); a.shape = 'DISK'; a.size = 2.5; a.energy = 90; aim(add('lamp', a), (-2.5, 2.5, 4), (0, 0, 0))
    w = bpy.data.worlds.new('sky'); scene.world = w; w.use_nodes = True; t = w.node_tree
    g = t.nodes.new('ShaderNodeTexCoord'); x = t.nodes.new('ShaderNodeSeparateXYZ'); r = t.nodes.new('ShaderNodeValToRGB')
    t.links.new(g.outputs['Generated'], x.inputs[0]); t.links.new(x.outputs['Z'], r.inputs[0]); t.links.new(r.outputs[0], t.nodes['Background'].inputs[0])
    t.nodes['Background'].inputs[1].default_value = .5; r.color_ramp.elements[1].color = linear('#CFE6FF'); r.color_ramp.elements[1].position = .75
    return r.color_ramp.elements[0]


def render(name, mode, clear):
    r = scene.render; r.film_transparent = clear; r.image_settings.color_mode = mode; r.filepath = os.path.join(OUT, name)
    bpy.ops.render.render(write_still=True)


ground = turf(); the_x(); the_ball((0, -.1, .38 + .41 * .62)); below = light()
c = bpy.data.cameras.new('camera'); c.angle = math.radians(23.4); c.shift_x = -.005; c.shift_y = .012; scene.camera = add('camera', c); aim(scene.camera, (0, -1.1, 5.7), (0, 0, .1))
r = scene.render; r.engine = 'CYCLES'; r.resolution_x = r.resolution_y = SIZE; r.image_settings.file_format = 'PNG'; r.image_settings.compression = 100
scene.cycles.samples = SAMPLES; scene.cycles.seed = 1; scene.cycles.use_denoising = True; scene.cycles.denoiser = 'OPENIMAGEDENOISE'; scene.cycles.sample_clamp_indirect = 6
scene.view_settings.view_transform = 'Standard'; scene.view_settings.exposure = -.55
p = bpy.context.preferences.addons['cycles'].preferences
if sys.platform == 'darwin':
    p.compute_device_type = 'METAL'; p.get_devices(); scene.cycles.device = 'GPU'
    for d in p.devices: d.use = True

below.color = linear('#FFFFFF'); render('icon-1024.png', 'RGB', False)
for o in ground: o.hide_render = True
below.color = linear('#4A2C06')   # no turf to stand on: the sides fall into a warm dark
render('icon-1024-dark.png', 'RGBA', True); render('icon-1024-tinted.png', 'BW', True)
