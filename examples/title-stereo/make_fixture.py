"""Create a portable FCPXML example and original stereo PCM in a new directory."""

import argparse
import math
import wave
import xml.etree.ElementTree as ET
from pathlib import Path

RATE = 48000
DURATION = 6
TEMPLATE = """<fcpxml version="1.10">
  <resources>
    <format id="r1" name="FFVideoFormat720p24" frameDuration="1/24s" width="1280" height="720" colorSpace="1-1-1 (Rec. 709)"/>
    <asset id="r2" name="Stereo tones" start="0s" duration="6s" hasAudio="1" audioSources="1" audioChannels="2" audioRate="48000">
      <media-rep kind="original-media" src=""/>
    </asset>
    <effect id="r3" name="Basic Title" uid=".../Titles.localized/Bumper:Opener.localized/Basic Title.localized/Basic Title.moti"/>
  </resources>
  <library><event name="Stereo example"><project name="Moon and sea">
    <sequence format="r1" duration="6s" tcStart="0s" tcFormat="NDF" audioLayout="stereo" audioRate="48k">
      <spine><gap name="Black background" offset="0s" start="0s" duration="6s">
        <asset-clip name="Stereo tones" ref="r2" lane="-1" offset="0s" start="0s" duration="6s" audioRole="music"/>
        <title name="Moon and sea" ref="r3" lane="1" offset="1s" start="0s" duration="3s">
          <text><text-style ref="ts1">月と海</text-style></text>
          <text-style-def id="ts1"><text-style font="Hiragino Sans" fontFace="W3" fontSize="54" fontColor="1 1 1 1" alignment="center"/></text-style-def>
          <adjust-transform position="-12 8"/>
        </title>
      </gap></spine>
    </sequence>
  </project></event></library>
</fcpxml>"""


def tone(index, start, stop, frequency):
    if not start <= index < stop:
        return 0
    ramp = min(1, (index - start) / 240, (stop - 1 - index) / 240)
    return round(1048576 * ramp * math.sin(2 * math.pi * frequency * (index - start) / RATE))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path, help="new directory")
    destination = parser.parse_args().destination.resolve()
    destination.mkdir()
    wav = destination / "stereo.wav"
    with wave.open(str(wav), "wb") as audio:
        audio.setparams((2, 3, RATE, 0, "NONE", "not compressed"))
        data = bytearray()
        for i in range(DURATION * RATE):
            left = tone(i, RATE // 2, RATE * 5 // 2, 440)
            right = tone(i, RATE * 3, RATE * 5, 880)
            for sample in (left, right):
                data.extend(sample.to_bytes(3, "little", signed=True))
        audio.writeframes(data)
    root = ET.fromstring(TEMPLATE)
    root.find("./resources/asset/media-rep").set("src", wav.as_uri())
    (destination / "input.fcpxml").write_bytes(
        b'<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE fcpxml>\n' + ET.tostring(root, encoding="utf-8") + b"\n"
    )
    print(destination / "input.fcpxml")


if __name__ == "__main__":
    main()
