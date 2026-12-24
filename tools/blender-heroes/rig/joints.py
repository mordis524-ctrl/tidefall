"""Where the bones sit in each raw model (1 unit tall, soles at -.5, +Z forward), placed by eye on front and side
views. Only the hero's left side is listed; the right side is its mirror, except where RIGHT_ARM moves it.
Fingers are [knuckle, middle, end, tip], or [knuckle, tip] for a straight one."""
import numpy as np

HEIGHT = {'rogue': 1.8, 'ranger': 1.8, 'mage': 1.95, 'dawnguard': 1.95}      # metres in the game, hair included
JOINTS = {
    'rogue': dict(
        Hips=(0, .02, 0), Spine=(0, .07, 0), Spine1=(0, .15, 0), Spine2=(0, .235, -.01), Neck=(0, .322, -.012), Head=(0, .375, -.005),
        Shoulder=(.03, .292, -.012), Arm=(.086, .266, -.017), ForeArm=(.147, .165, -.022), Hand=(.2174, .050, .003),
        UpLeg=(.052, .018, 0), Leg=(.068, -.215, 0), Foot=(.085, -.437, -.03), ToeBase=(.103, -.485, .035),
        Index=[(.248, .014, .022), (.263, -.037, .023)], Middle=[(.244, .016, .008), (.2495, -.0465, .009)],
        Ring=[(.2397, .014, -.0057), (.2426, -.042, -.006)], Pinky=[(.233, .010, -.018), (.236, -.030, -.019)],
        Thumb=[(.211, .0377, .022), (.2096, .017, .029), (.211, 0, .0315), (.211, -.017, .032)]),
    'ranger': dict(
        Hips=(0, .02, .008), Spine=(0, .07, .005), Spine1=(0, .15, 0), Spine2=(0, .235, -.01), Neck=(0, .32, -.012), Head=(0, .373, -.005),
        Shoulder=(.032, .29, -.012), Arm=(.088, .262, -.015), ForeArm=(.142, .166, -.02), Hand=(.222, .058, .030),
        UpLeg=(.053, .018, .01), Leg=(.066, -.215, 0), Foot=(.085, -.437, -.03), ToeBase=(.103, -.485, .035),
        Index=[(.258, .020, .050), (.287, -.021, .089)], Middle=[(.252, .016, .048), (.274, -.0335, .094)],
        Ring=[(.244, .010, .043), (.256, -.034, .085)], Pinky=[(.2347, .006, .036), (.2385, -.025, .068)],
        Thumb=[(.2316, .050, .034), (.255, .039, .0535), (.274, .0336, .0677), (.288, .030, .075)]),
    'mage': dict(
        Hips=(0, -.02, .003), Spine=(0, .03, .003), Spine1=(0, .115, 0), Spine2=(0, .198, -.01), Neck=(0, .287, -.012), Head=(0, .335, -.005),
        Shoulder=(.035, .262, -.012), Arm=(.096, .243, -.015), ForeArm=(.152, .128, -.033), Hand=(.230, .005, -.019),
        UpLeg=(.055, -.022, .003), Leg=(.072, -.23, 0), Foot=(.09, -.437, -.03), ToeBase=(.108, -.485, .035),
        Index=[(.262, -.036, .008), (.268, -.062, .014), (.267, -.079, .017), (.266, -.094, .019)],
        Middle=[(.264, -.036, -.008), (.271, -.064, -.003), (.270, -.081, -.002), (.269, -.097, -.001)],
        Ring=[(.260, -.036, -.024), (.264, -.062, -.021), (.261, -.079, -.021), (.257, -.095, -.021)],
        Pinky=[(.253, -.034, -.038), (.254, -.057, -.037), (.250, -.072, -.037), (.245, -.086, -.038)],
        Thumb=[(.222, -.012, .004), (.2253, -.042, .018), (.2316, -.058, .019), (.237, -.072, .018)]),
    'dawnguard': dict(
        Hips=(0, .012, -.003), Spine=(0, .062, -.004), Spine1=(0, .14, -.004), Spine2=(0, .222, -.010), Neck=(0, .305, -.012), Head=(0, .350, -.005),
        Shoulder=(.034, .286, -.016), Arm=(.106, .262, -.019), ForeArm=(.167, .137, -.021), Hand=(.229, .021, .015),
        UpLeg=(.056, .004, -.004), Leg=(.084, -.226, -.006), Foot=(.101, -.437, -.032), ToeBase=(.118, -.485, .030),
        Index=[(.2465, -.024, .0540), (.2458, -.0500, .0600), (.2440, -.0632, .0645), (.2416, -.0775, .0670)],
        Middle=[(.2500, -.022, .0360), (.2492, -.0520, .0410), (.2467, -.0662, .0436), (.2392, -.0835, .0470)],
        Ring=[(.2480, -.022, .0195), (.2450, -.0510, .0222), (.2382, -.0638, .0262), (.2325, -.0755, .0278)],
        Pinky=[(.2420, -.022, .0055), (.2385, -.0505, .0082), (.2329, -.0598, .0105), (.2285, -.0685, .0122)],
        Thumb=[(.2140, .004, .0370), (.2125, -.0150, .0510), (.2100, -.0267, .0605), (.2072, -.0405, .0665)]),
}
RIGHT_ARM = {'mage': dict(ForeArm=(0, 0, .035), Hand=(0, 0, .073))}   # his right arm hangs further forward


def place(hero):
    """name -> position in metres, soles at 0. Finger tips come back too, as <finger>4."""
    out = {}
    for k, v in JOINTS[hero].items():
        if isinstance(v, list):
            if len(v) == 2: a, b = map(np.array, v); v = [a + (b - a) * f for f in (0, .45, .75, 1)]
            pts = {f'Hand{k}{i + 1}': p for i, p in enumerate(v)}
        else: pts = {k: v}
        for n, p in pts.items():
            p = np.array(p, float)
            if n in ('Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head'): out[n] = p; continue
            out['Left' + n] = p; q = p * [-1, 1, 1]
            shift = RIGHT_ARM.get(hero, {}); q = q + np.array(shift.get('Hand' if n.startswith('Hand') else n, (0, 0, 0)))
            out['Right' + n] = q
    return {n: (p + [0, .5, 0]) * HEIGHT[hero] for n, p in out.items()}
