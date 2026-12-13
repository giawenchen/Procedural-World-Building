"""Shared helpers for the otter cove rig scripts: colours, flat materials, review stage, cameras, renders."""
import math
import os
import random

import bpy
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
# The scripts work on the cove otter built by build.py, or, when OTTER_RIG=painted, on the painted
# otter that painted/fit.py lays onto the same skeleton. Each has its own rig file, clip file and previews.
PAINTED = os.environ.get('OTTER_RIG') == 'painted'
RIG_FILE = os.path.join(HERE, 'painted', 'otter-painted-rig.blend') if PAINTED else os.path.join(HERE, 'otter-cove-rig.blend')
CLIPS_FILE = os.path.join(HERE, 'painted', 'otter-painted-clips.blend') if PAINTED else os.path.join(HERE, 'otter-cove-clips.blend')
PREVIEW = os.path.join(HERE, 'painted', 'preview') if PAINTED else os.path.join(HERE, 'preview')

FPS = 24
# Soft teal water from the surface and underwater stills — not the earlier sage green.
WATER = '#5a9ea4'
VEIL = '#8a9a94'                                # the pale film over anything just below the surface
LEVEL = .19                                     # height of the water surface in the review stage
LIGHT = Vector((.3, -.3, .9)).normalized()      # where the lit band of the two-tone shading faces
CELL = .02                                      # size of one fur tuft in rest-pose units

# The head's own frame in the rest pose. The otter floats on its back with the face turned up to the
# sky and the chin tipped a little toward the chest, as in the surface-float reference.
HEAD_TILT = math.radians(12)
FACE = Vector((0, math.sin(HEAD_TILT), math.cos(HEAD_TILT)))     # out of the face, nose first
CROWN = Vector((0, -math.cos(HEAD_TILT), math.sin(HEAD_TILT)))   # from the chin toward the top of the head


def srgb(code, alpha=1.0):
    """Hex colour to the linear values Blender stores."""
    code = code.lstrip('#')
    channels = [int(code[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return (*[c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in channels], alpha)


def flat(name, code, coat=False, shade=.86, lit=.8, wet=True, veil=.6, depth=.55, foam=True):
    """An unlit material in the style of the reference.

    Two flat tones split by the surface direction, a pale veil and a fade below the water surface,
    a broken white line at the waterline, and hard-edged fur tufts on meshes that carry the
    'Shell' and 'Rest' attributes. Meshes without those attributes stay solid.
    """
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = srgb(code)
    mat.use_nodes = True
    tree = mat.node_tree
    tree.nodes.clear()
    new, link = tree.nodes.new, tree.links.new

    def feed(socket, value):
        if hasattr(value, 'is_linked'):
            link(value, socket)
        else:
            socket.default_value = value

    def math_(operation, a, b=0.0, clamp=False):
        node = new('ShaderNodeMath')
        node.operation, node.use_clamp = operation, clamp
        feed(node.inputs[0], a)
        feed(node.inputs[1], b)
        return node.outputs[0]

    def mix(factor, a, b):
        node = new('ShaderNodeMix')
        node.data_type = 'RGBA'
        feed(node.inputs[0], factor)
        feed(node.inputs[6], a)
        feed(node.inputs[7], b)
        return node.outputs[2]

    def attribute(label, output):
        node = new('ShaderNodeAttribute')
        node.attribute_name = label
        return node.outputs[output]

    geometry = new('ShaderNodeNewGeometry')
    colour = attribute('Coat', 'Color') if coat else srgb(code)

    # Two tones: surfaces facing the light keep the base colour, the rest are a step darker.
    facing = new('ShaderNodeVectorMath')
    facing.operation = 'DOT_PRODUCT'
    link(geometry.outputs['Normal'], facing.inputs[0])
    facing.inputs[1].default_value = LIGHT
    colour = mix(math_('GREATER_THAN', facing.outputs['Value'], lit), mix(1 - shade, colour, (0, 0, 0, 1)), colour)

    if wet:
        height = new('ShaderNodeSeparateXYZ')
        link(geometry.outputs['Position'], height.inputs[0])
        below = math_('SUBTRACT', LEVEL, height.outputs['Z'])
        under = math_('GREATER_THAN', below, 0.0)
        colour = mix(math_('MULTIPLY', under, veil), colour, srgb(VEIL))
        colour = mix(math_('DIVIDE', below, depth, clamp=True), colour, srgb(WATER))
        if foam:
            # Soft painterly patches at the waterline, as in the surface-float stills — larger
            # broken shapes, not a hard jagged fringe of single cells.
            patches = new('ShaderNodeTexNoise')
            patches.inputs['Scale'].default_value = 1.6
            patches.inputs['Detail'].default_value = 2.0
            patches.inputs['Roughness'].default_value = .55
            link(geometry.outputs['Position'], patches.inputs['Vector'])
            line = math_('MULTIPLY', under, math_('LESS_THAN', below, .038))
            soft = math_('SUBTRACT', patches.outputs[0], .38, clamp=True)
            soft = math_('MULTIPLY', soft, 2.4, clamp=True)
            colour = mix(math_('MULTIPLY', line, soft), colour, (1, 1, 1, 1))

    # Fur: each tuft is one cell of the rest pose and reaches a random number of shells high.
    cell = new('ShaderNodeVectorMath')
    cell.operation = 'SCALE'
    link(attribute('Rest', 'Vector'), cell.inputs[0])
    cell.inputs['Scale'].default_value = 1 / CELL
    snapped = new('ShaderNodeVectorMath')
    snapped.operation = 'FLOOR'
    link(cell.outputs['Vector'], snapped.inputs[0])
    tuft = new('ShaderNodeTexWhiteNoise')
    tuft.noise_dimensions = '3D'
    link(snapped.outputs['Vector'], tuft.inputs['Vector'])
    solid = math_('GREATER_THAN', tuft.outputs['Value'], math_('SUBTRACT', attribute('Shell', 'Fac'), .001))

    paint = new('ShaderNodeEmission')
    feed(paint.inputs['Color'], colour)
    blend = new('ShaderNodeMixShader')
    link(solid, blend.inputs[0])
    link(new('ShaderNodeBsdfTransparent').outputs[0], blend.inputs[1])
    link(paint.outputs[0], blend.inputs[2])
    link(blend.outputs[0], new('ShaderNodeOutputMaterial').inputs['Surface'])
    if hasattr(mat, 'surface_render_method'):
        mat.surface_render_method = 'DITHERED'
    return mat


def stage(scene, kelp=True):
    """Soft teal water with olive-gold kelp ribbons fading into depth, as in the float stills."""
    mesh = bpy.data.meshes.new('Water')
    size = 30
    mesh.from_pydata([(-size, -size, 0), (size, -size, 0), (size, size, 0), (-size, size, 0)], [], [(0, 1, 2, 3)])
    mesh.materials.append(flat('Water', WATER, shade=1, wet=False))
    water = bpy.data.objects.new('Water', mesh)
    water.location.z = -1.4
    scene.collection.objects.link(water)

    if kelp:
        # Flat ribbons, not square pillars: a thin cross-section and a longer lean, like the
        # golden kelp in the surface stills and the green stands underwater.
        rng = random.Random(7)
        verts, faces = [], []
        step = .55
        for i in range(-10, 11):
            for j in range(-8, 11):
                x, y = (i + rng.uniform(-.4, .4)) * step, (j + rng.uniform(-.4, .4)) * step
                # Keep the water around the otter open.
                if (x / 1.05) ** 2 + ((y - .35) / 1.9) ** 2 < 1:
                    continue
                top = LEVEL + rng.uniform(-.55, .06)
                length = 1.35 + rng.uniform(0, .55)
                half_w, half_t = rng.uniform(.035, .06), rng.uniform(.012, .02)
                lean = Vector((rng.uniform(-.12, .12), rng.uniform(-.04, .18), -1)).normalized() * length
                yaw = rng.uniform(0, math.tau)
                side = Vector((math.cos(yaw), math.sin(yaw), 0))
                across = Vector((-side.y, side.x, 0))
                at = len(verts)
                for base in (Vector((x, y, top)), Vector((x, y, top)) + lean):
                    verts += [
                        base + side * (a * half_w) + across * (b * half_t)
                        for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))
                    ]
                faces += [(at, at + 1, at + 2, at + 3)] + [
                    (at + (k + 1) % 4, at + k, at + 4 + k, at + 4 + (k + 1) % 4) for k in range(4)
                ]
        tips = bpy.data.meshes.new('KelpTips')
        tips.from_pydata(verts, [], faces)
        # Olive-gold tips above the teal; deeper stands read greener through the veil.
        tips.materials.append(flat('Kelp', '#9aa84a', shade=.84, lit=.55, veil=.35, depth=1.1, foam=False))
        scene.collection.objects.link(bpy.data.objects.new('KelpTips', tips))

    world = bpy.data.worlds.new('Review')
    world.color = srgb(WATER)[:3]
    world.use_nodes = True
    background = world.node_tree.nodes.get('Background')
    if background:
        background.inputs[0].default_value = srgb(WATER)
        background.inputs[1].default_value = 1
    scene.world = world
    scene.render.engine = 'BLENDER_EEVEE'
    scene.eevee.taa_render_samples = 16
    scene.view_settings.view_transform = 'Standard'
    scene.view_settings.look = 'None'
    scene.render.film_transparent = False
    scene.render.image_settings.file_format = 'PNG'
    scene.render.fps = FPS
    return water


def camera(scene, name, target, distance, elevation, azimuth, fov=30):
    """A camera orbiting `target`. Angles in degrees; azimuth 0 looks from +X."""
    data = bpy.data.cameras.new(name)
    data.sensor_fit = 'VERTICAL'
    data.angle = math.radians(fov)
    cam = bpy.data.objects.new(name, data)
    scene.collection.objects.link(cam)
    e, a = math.radians(elevation), math.radians(azimuth)
    target = Vector(target)
    cam.location = target + Vector((math.cos(e) * math.cos(a), math.cos(e) * math.sin(a), math.sin(e))) * distance
    cam.rotation_euler = (target - cam.location).to_track_quat('-Z', 'Y').to_euler()
    return cam


def render(scene, cam, path, width=960, height=540):
    scene.camera = cam
    scene.render.resolution_x = width
    scene.render.resolution_y = height
    scene.render.resolution_percentage = 100
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
