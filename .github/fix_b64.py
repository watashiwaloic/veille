#!/usr/bin/env python3
import hashlib
from pathlib import Path

def blob_sha(data: bytes) -> str:
    return hashlib.sha1(b'blob %d\0' % len(data) + data).hexdigest()

OPS = [
    ("_b64chunks/part16/03",
     "VHIiOo7FhngxXLl1W1/4xuvywtcGj/3W0+hSzYWpBZEKDfp7QQN",
     "VHIiOo7FhngxXLl1W1/4xuvywjcGj/3W0+hSzYWpBZEKDfp7QQN"),
]

CHUNKS = {
    "part01": [
        "a22c24863bf90c2b2bd6e9ac637ccd0992a8fdc0",
        "55d4dcfe6069e954755176d981c1e58077d154dc",
        "764f44f768b373441e3661e766b9bace6b988057",
        "d44171257992484b8b3cf857ca3dbf72578883d3",
        "ecf94a35ea89232018fba46cad21e4b9eff19e0d",
        "e8c26d6a94c57321ff2311153d081cd2f20143ba",
    ],
    "part02": [
        "3b7be8dd8970e328e576ab7c9fd9d0c19636e5b5",
        "0d08b9761af6ce3b7eaa564414fb5efbab7ec6e3",
        "e9086084fe19a68287177dcc21510bdec8ece0b9",
        "75eb79004ec250354a104fd4bcb6f5c45d455316",
        "9908f215b25906ed217dd7658e9ed1510fab1071",
        "4379fb9d3ca4e31ff1447fff9912c7708049337e",
    ],
    "part04": [
        "8c9a8ddbfd5f6d4f66e14f1703b44a0166b97bbe",
        "cce1d7ad10fec42b4ba870b776607ea29dfd7819",
        "f2397b35baee67c02c0e0729719d271fa84a0a48",
        "e9a20d1522b32547abf127100bce70830403bc82",
        "36f8e85b7dd3175a038e187977326f4b0ca9d195",
    ],
    "part05": [
        "7315cc4dff034a8274ec8575719a4a78d3e57663",
        "5fd6dff8d9edfc65f008899d5b4f9e5f06df4485",
        "88b85b3535374e636ef0e8ba2bcd19482d916251",
        "c2b1b6e5171cc2cdf9385a181228ef53967a179b",
        "c2dd3eaa8b372b060d5e4795525b4a74c4613c67",
    ],
    "part08": [
        "3be835de80ae46c4bf3c3982c3cfe6844c959e0a",
        "3b67825df65d39f85e94124d7ec1fc60e5ee30e4",
        "2286513e41a94ed9ec62fd5bee9e047ae49ad805",
        "9db5430a8ae26cfd0fedcfeec6c77698c4e3dc10",
        "5ea38c8d2c59ae4b6f1b5f95efb3c2bc59ebdf1e",
    ],
    "part10": [
        "fb5a53c5c1d37c7f673acdba85f4f7170735004a",
        "14d23c53b7e001b2a89c150f2e4859f37d27d098",
        "be2b40baa1b40594b13d41351a7438a6845b339c",
        "ed9ca027e7ef8d4c29e82956da0c3bb1aafabf96",
        "2950c011f50dd656f578f18f8244d6a9ac6cccfc",
    ],
    "part11": [
        "adddeb9b3660f4ec67ee6e2c17e1734a7d037010",
        "1ccd591bb573b9fd08a90d1a7f4f3692b44b6067",
        "bbb443c61b0930563333ee23ec3dbd3f29e258d9",
        "36e913823ff091877d63fddc56efb40ffe5f68e1",
        "ce5fa38eb43cb2e42d5c9b9c9193945069481818",
        "76743e7a61bb18f42072dccfe054dd66be1f2ac9",
    ],
    "part13": [
        "8c3a2535b5d0cb561df5d01510bc62f0744b0677",
        "f6173b338ed8c2591ffaec6d5233420ede948cb6",
        "e9fa2d7f25217c66611932b1b3d45fd6f2bc0759",
        "9a3e868abaedc6a524156e21f9beaf662398c1e5",
        "ce68b0981249ab9e349684e803dfdc59026a4d46",
        "be3b490eebbf20d690707c99df93c401663f8ae0",
    ],
    "part14": [
        "83347645b256d38aa81e4b6ef29fabedfa815dd8",
        "72fba9bb9a07b1c29d0ff036b2f7434e56065164",
        "bfd7afc311994cc8e936e95a36c784307b9f4f0c",
        "6dcfad9c72addab8486c45c939a2437bb8cefc3a",
        "34c9b56859462b99e0d840820bab142d68651dae",
    ],
    "part15": [
        "6fd7b1b5235984e94830b3c802f83dac6091ede7",
        "1bd1136fe88270b8d0026b029306ee0012a78bbe",
        "4f32779346c417b997358e02ad1c7906e1880f3f",
        "a734bc33fb969de8fea977c8c7a7077ade1a34a6",
        "41b3410ab913f82ec829a8d4de3cc074af58aee6",
    ],
    "part16": [
        "1e0a82a889d9effaf3e613d566470bfcc1611365",
        "3f8130b6a31cf49e9b106785b7146c8b0eda3027",
        "e2ca9a17413915e1a3d6f2c5cbe3e9ad25726895",
        "4bee613f0b364fffd536a1a6a476ea90a5a01732",
        "8a4b8c03697139a22289cc078e1738ed4a319bab",
    ],
}

FINALS = {
    1: ("images.b64.part1.json", 26995, "6ab8434e35d393402253c0044392359f945813c3"),
    2: ("images.b64.part2.json", 23453, "133a5b5ccffcf441ec2cff289bc9b4a2a1d11d5b"),
    4: ("images.b64.part4.json", 18758, "ff47881d69970cb7e58c153d180e75ce0f54bde1"),
    5: ("images.b64.part5.json", 22318, "5a93d2db0755b20c63da4622e5aaaefbe4227aa1"),
    8: ("images.b64.part8.json", 21078, "281fc95d42f68b8a1af92452802440765fbd5445"),
    10: ("images.b64.part10.json", 21818, "5ca3c714b168fc161c521a645552fbe5792831a9"),
    11: ("images.b64.part11.json", 23442, "daeada9be9c9513d27f5e568cef7dd99b1235d24"),
    13: ("images.b64.part13.json", 23275, "9f4396f95595b8e11ade831eca47443651002b4c"),
    14: ("images.b64.part14.json", 20936, "b7374bea59b646e3ffac4115b7233e46aa393f73"),
    15: ("images.b64.part15.json", 21803, "714d4e5e8bcdfd779b5f6b1203ef57442e6cefed"),
    16: ("images.b64.part16.json", 18687, "81b7411ef78ce23c4806af04f2a35adbd4af0b27"),
}


def main() -> None:
    for path, old, new in OPS:
        p = Path(path)
        if not p.exists():
            print("skip missing", path)
            continue
        text = p.read_text(encoding="utf-8")
        if old == new or (old not in text and new in text):
            print("already fixed", path)
            continue
        if text.count(old) != 1:
            raise SystemExit(f"marker count {path} {text.count(old)}")
        p.write_text(text.replace(old, new, 1), encoding="utf-8", newline="\n")
        print("patched", path)

    for part, shas in CHUNKS.items():
        num = int(part.replace("part", ""))
        blobs = []
        ok = True
        for i, exp in enumerate(shas):
            p = Path(f"_b64chunks/{part}/{i:02d}")
            if not p.exists():
                ok = False
                break
            data = p.read_bytes()
            got = blob_sha(data)
            if got != exp:
                print(f"chunk mismatch {p} got {got} size {len(data)} expect {exp}")
                ok = False
                break
            blobs.append(data)
        if not ok:
            continue
        data = b"".join(blobs)
        name, size, exp = FINALS[num]
        got = blob_sha(data)
        if len(data) != size or got != exp:
            raise SystemExit(f"assemble {name} size {len(data)} sha {got}")
        Path(name).write_bytes(data)
        for i in range(len(shas)):
            Path(f"_b64chunks/{part}/{i:02d}").unlink()
        d = Path(f"_b64chunks/{part}")
        if d.exists() and not any(d.iterdir()):
            d.rmdir()
        print("assembled", name, got)

    root = Path("_b64chunks")
    if root.exists() and not any(root.rglob("*")):
        for d in sorted(root.rglob("*"), reverse=True):
            if d.is_dir():
                d.rmdir()
        root.rmdir()

    pending = [n for n, (name, size, exp) in FINALS.items() if not Path(name).exists() or blob_sha(Path(name).read_bytes()) != exp]
    if not pending and not root.exists():
        Path(".github/fix_b64.py").unlink(missing_ok=True)
        wf = Path(".github/workflows/restore-b64.yml")
        wf.unlink(missing_ok=True)
        wdir = Path(".github/workflows")
        if wdir.exists() and not any(wdir.iterdir()):
            wdir.rmdir()
        gh = Path(".github")
        if gh.exists() and not any(gh.iterdir()):
            gh.rmdir()
        print("helpers removed")
    else:
        print("pending parts", pending)

if __name__ == "__main__":
    main()
