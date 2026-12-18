"""Reproduce the V32 photograph estimates. Optional, needs NumPy and SciPy.
All observations are manual image coordinates, not surveyed ground control.
Annotated sources and their limitations are in docs/HEIGHTS.md.
"""
import numpy as np
from scipy.optimize import least_squares

# Court coordinates in metres, origin at the west centre circle, y south.
# West/east centre marks on V16 tile 79 are about 63 px apart. Court north
# line to midcourt is ~52.5 px and the sidelines are ~56 px apart.
court = np.array([[-7.5,-14],[7.5,-14],[9.3,-14],[24.3,-14],[0,0],
                  [16.8,0],[-7.5,14],[0,-14],[16.8,-14]])
image = np.array([[920,369],[973,339],[982,335],[1030,308],[988,386.7],
                  [1048,353.7],[1002,439],[946,355],[1006,322]])
# V16 tiles 75 and 78 form one column immediately west of tile 79.
# The football field has NO assumed dimensions.
field = np.array([[75,235-256],[198,235-256],[75,219],[198,219],[136.5,100]])
field_image = np.array([[625,358],[752,297],[785,534],[924,457],[768,406]])
observed = np.vstack([image,field_image])


def ground(scale):
    return np.vstack([court,(field-[256+29,187.5])/scale])


def project(params, points, height=0):
    theta, tilt, roll, focal, depth, x0, y0 = params
    x, y = np.asarray(points).T
    u = np.cos(theta)*x + np.sin(theta)*y
    v = -np.sin(theta)*x + np.cos(theta)*y
    z = depth - np.cos(tilt)*v - np.sin(tilt)*height
    w = np.sin(tilt)*v - np.cos(tilt)*height
    return np.array([949.5+focal*(x0+np.cos(roll)*u-np.sin(roll)*w)/z,
                     540+focal*(y0+np.sin(roll)*u+np.cos(roll)*w)/z]).T


def calibrate(points, pixels):
    result = least_squares(lambda p: (project(p,points)-pixels).ravel(),
                           [.68,.72,0,1300,300,9,-35],
                           bounds=([.3,.45,-.15,650,100,-50,-100],
                                   [1.2,1.1,.15,2600,700,70,0]))
    return result.x, np.sqrt(np.sum(result.fun**2)/len(pixels))


# Rows run from bottom to top. Each vertical column has its own world x,y.
# Fit the rise between repetitions, never infer a floor count from the roof.
north = [
    [[1007,572.5],[1007.6,560.8],[1008.9,548.6],[1009.5,536.2],[1010.5,524.1]],
    [[1020,584.6],[1020.7,572.3],[1021.4,560.1],[1022.3,548.3],[1023.6,536]],
]
front = [
    [[1024.5,720],[1025.4,711],[1026.4,700],[1027.4,689],[1028.4,678]],
    [[1051.6,692],[1053.2,682],[1054.8,670],[1056.4,659],[1058,647]],
]
corner = [[[1002,578],[1007,507]]]


def rise(cam, columns, lowest):
    def error(values):
        rows = []
        for j, col in enumerate(columns):
            h = lowest + np.arange(len(col))*values[-1]
            rows.extend(project(cam,values[2*j:2*j+2],h) - col)
        return np.ravel(rows)
    fit = least_squares(error,[-28,43]*len(columns)+[3.4])
    return fit.x[-1]


def render_camera(cam):
    # World x right, y up, z south. Three uses -Z forward and +Y up.
    theta, tilt, roll, focal, depth, x0, y0 = cam
    u = np.array([np.cos(theta),0,np.sin(theta)])
    v = np.array([-np.sin(theta),0,np.cos(theta)])
    h = np.array([0,1,0])
    w = np.sin(tilt)*v - np.cos(tilt)*h
    rot = np.array([np.cos(roll)*u-np.sin(roll)*w,
                    -np.sin(roll)*u-np.cos(roll)*w,
                    np.cos(tilt)*v+np.sin(tilt)*h])
    position = [23.2,1.42,-65.4] - rot.T @ [x0,-y0,-depth]
    assert np.isclose(np.linalg.det(rot), 1)
    return dict(fov=np.degrees(2*np.arctan(540/focal)), position=position.tolist(),
                rotation=rot.T.flatten().tolist())


# Outer edges of the long straight roof, west of the bend. Compare apparent
# depth perpendicular to the outer edge at the same image x on the near side.
def roof_section(lines):
    a,b,c,d = np.array(lines)
    start = c + (1112-c[0])/(d[0]-c[0])*(d-c)
    edge = (b-a)/np.linalg.norm(b-a)
    end = a + np.dot(start-a,edge)*edge
    return np.array([start,end])


def roof_checks(cam):
    # At x=1112 the dark roof extends to about row 490. The white near
    # parapet starts around 492 and peaks near 495. Use its upper band.
    real = roof_section([[1008,509],[1141,429],[1095,504],[1138,478]])
    # school.js stretch(backLine,6,5.94,0), north and south parapet caps.
    xz = np.array([[2,-28.04],[16,-28.04],[2,-16.16],[16,-16.16]])
    y = 6*3.68 + np.array([1.042,1.042,.751,.751])
    model = roof_section(project(cam,xz-[23.2,-65.4],y-1.42))
    return real,model


def field_roof_offset():
    """Offset from the west facade's south corner, independent of plan drawings.
    Compare two heights on the same aerial. The intervals vary assumptions,
    not unknown lens distortion or uncertainty in identifying the corners.
    """
    outline = np.array([[1051,486],[1063,478],[1078,491],[1066,499]])
    cases = []
    for scale in (3.65,3.75,3.85):
        cam, _ = calibrate(ground(scale),observed)
        def backproject(pixel, level):
            return least_squares(lambda xy:project(cam,xy,level)-pixel,[-25,45]).x
        for h in (18,19,20):
            corner = backproject([1031,533],h)
            for rise in (2,3.3):
                roof = np.array([backproject(p,h+rise) for p in outline])
                east, south = roof.mean(axis=0)-corner
                cases.append([east,-south,*np.ptp(roof,axis=0)])
    for label, values in zip(('向东','向北','东西包围宽','南北包围深'),np.array(cases).T):
        print(f'北排西端屋顶小间 {label} {min(values):.1f}–{max(values):.1f} m')


def comparison(args):
    import base64
    import json
    from pathlib import Path
    root = Path(__file__).resolve().parents[1]
    folder = root / "dist/V32"
    cam, _ = calibrate(ground(3.75), observed)
    if args.capture:
        # Playwright CLI run-code --filename=... in a local browser session.
        capture = (root / "tools/aerial-view.js").read_text()
        print("async page=>{")
        print("await page.goto(" + json.dumps((folder/"Campus2001.html").as_uri()) + ");")
        print("""await page.waitForSelector('html[data-ready="3d"]',{timeout:30000});
const dl=page.waitForEvent('download');""")
        print("await page.evaluate(" + capture + "," + json.dumps(render_camera(cam)) + ");")
        print("await (await dl).saveAs('model-v32.jpg');}")
        return
    def jpeg(path):
        return "data:image/jpeg;base64,"+base64.b64encode(path.read_bytes()).decode("ascii")
    template = (root/"tools/aerial-compare.html").read_text()
    html = template.replace("@PHOTO@",jpeg(root/"references/photos/v25-aerial.jpg"))
    html = html.replace("@RENDER@",jpeg(Path(args.compare)))
    for key, points in zip(["REAL","MODEL"],roof_checks(cam)):
        width = np.linalg.norm(points[1]-points[0])
        html = html.replace("@"+key+"_PX@",str(round(width)))
        html = html.replace("@"+key+"@", " ".join(f"{x:.2f},{y:.2f}" for x,y in points))
    dest = folder/"Proportions.html"
    dest.write_text(html)
    print(dest)


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--capture",action="store_true",help="打印离线 Playwright 取景脚本")
    mode.add_argument("--compare",metavar="JPEG",help="从模型渲染结果生成私用对照页")
    args = parser.parse_args()
    if args.capture or args.compare:
        comparison(args)
        raise SystemExit
    field_roof_offset()
    for scale in (3.65,3.75,3.85):
        world = ground(scale)
        camera, rms = calibrate(world,observed)
        print(f'{scale:.2f} px/m  14 点重投影 RMS {rms:.2f} px  '
              f'北排窗距 {rise(camera,north,3):.2f} m  '
              f'前排廊距 {rise(camera,front,1):.2f} m  '
              f'西端楼角可见高差 {rise(camera,corner,0):.1f} m')
    scale = 3.75
    cam, rms = calibrate(court,image)
    print(f'仅用篮球场 9 点  RMS {rms:.2f} px  北排窗距 {rise(cam,north,3):.2f} m')
    print(f'足球场白线 {240/scale:.1f} × {123/scale:.1f} m')
    # Projection check uses model coordinates, not the digitized satellite points.
    pitch = np.array([[-32.65,-121.45],[-.45,-121.45],[-32.65,-56.35],
                      [-.45,-56.35],[-16.55,-88.9]]) - [23.2,-65.4]
    def check(label, camera):
        errors = np.linalg.norm(project(camera,pitch)-field_image,axis=1)
        print(f'{label}  模型足球场四角偏差 {errors[:4].min():.1f}–{errors[:4].max():.1f} px  中心 {errors[-1]:.1f} px')
    check("仅篮球场定机位",cam)
    cam, _ = calibrate(ground(scale),observed)
    check("两场联合定机位",cam)
    for name, (a,b) in zip(['航拍','模型'],roof_checks(cam)):
        print(f'{name}北排直段屋面投影宽 {np.linalg.norm(a-b):.1f} px  端点 {a.round(1)}、{b.round(1)}')
    print(f'模型跑道内缘 {4*36.68+2*np.pi*17.52:.1f} m')
    # Separate epoch (tiles 63, 66, 69). Bounds vary the two unclear arcs,
    # excluding the straight western sprint extension.
    def oval(length, outer_radius, inner_radius):
        return (2*(length-2*outer_radius)+2*np.pi*inner_radius)/scale
    print(f'跑道内缘粗核 {oval(440,86,65):.1f} m  '
          f'边缘取点变化 {oval(438,90,64):.1f}–{oval(443,83,67):.1f} m')
