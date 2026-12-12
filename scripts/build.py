#!/usr/bin/env python3
"""把 src/ 下的多文件原型打包成单文件 HTML，输出到 dist/。

用法：
    python3 scripts/build.py            打包并写入 dist/
    python3 scripts/build.py --check    只校验 dist/ 是否与 src/ 一致，不写文件

原型本身不依赖任何构建工具或第三方库。本脚本只做一件事：
把 index.html 引用的本地脚本原样内联，得到一个可以双击打开、单独分发的 HTML 文件。
修改 src/ 之后重新运行本脚本，并把 dist/ 的新产物一并提交。
"""

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = ROOT / "src"
OUT_FILE = ROOT / "dist" / "百舸Token工厂-原型V1.0.html"

SCRIPT_TAG = re.compile(r'<script src="(?P<src>[^"]+)"></script>')
UNRESOLVED_SCRIPT = re.compile(r"<script[^>]*\ssrc=", re.IGNORECASE)


def build() -> tuple:
    """返回 (打包后的完整 HTML 文本, 已内联的脚本名列表)。"""
    html = (SRC_DIR / "index.html").read_text(encoding="utf-8")
    inlined = []

    def inline(match: re.Match) -> str:
        name = match.group("src")
        script = SRC_DIR / name
        if not script.is_file():
            raise ValueError(f"index.html 引用的脚本不存在：{name}")
        code = script.read_text(encoding="utf-8")
        # HTML 解析器遇到字面量 </script 就会提前结束脚本块，所以源码里不允许出现
        if "</script" in code.lower() or "<!--" in code:
            raise ValueError(f"{name} 含有 </script 或 <!--，不能直接内联到 HTML")
        inlined.append(name)
        return f"<script>\n/* ===== {name} ===== */\n{code.rstrip(chr(10))}\n</script>"

    output = SCRIPT_TAG.sub(inline, html)
    if not inlined:
        raise ValueError('index.html 中没有找到 <script src="…"></script>')
    leftover = UNRESOLVED_SCRIPT.search(output)
    if leftover:
        raise ValueError(f"仍有未内联的外部脚本：{leftover.group(0)}")
    return output, inlined


def main(argv: list) -> int:
    if argv not in ([], ["--check"]):
        print("用法：python3 scripts/build.py [--check]", file=sys.stderr)
        return 2
    output, inlined = build()
    size = len(output.encode("utf-8"))
    if argv == ["--check"]:
        current = OUT_FILE.read_text(encoding="utf-8") if OUT_FILE.exists() else ""
        if current == output:
            print(f"dist 已是最新：{OUT_FILE.relative_to(ROOT)}（{size:,} 字节）")
            return 0
        print("dist 与 src 不一致，请运行 python3 scripts/build.py 重新打包")
        return 1
    OUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    OUT_FILE.write_text(output, encoding="utf-8")
    print(f"已打包 {len(inlined)} 个脚本 → {OUT_FILE.relative_to(ROOT)}（{size:,} 字节）")
    print("内联：" + "、".join(inlined))
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main(sys.argv[1:]))
    except (OSError, ValueError) as exc:
        print(f"构建失败：{exc}", file=sys.stderr)
        sys.exit(2)
