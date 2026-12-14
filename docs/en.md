# Novy

Novy cooker hoods: speed, lighting, timer via RF command

Novy hoods are driven by a 433 MHz remote. Gladys cannot transmit RF itself, so this integration sends each command over your local network to an **RF bridge** (for example an ESP32 with a 433 MHz transmitter) that replays the Novy code. Nothing leaves your home network.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Novy** and click **Install**.
3. Wait for the container to start.

## Configuration

Enter the **RF bridge URL** (for example `http://192.168.1.50`) and save, then use **Test the RF bridge**. The integration sends `POST <url>/command` with the JSON body `{"device": "novy", "command": "..."}`, where the command is `light`, `speed_0` to `speed_4` or `timer`. Your bridge must translate these into the Novy RF codes.

## Usage

Run a scan, then add the **Novy cooker hood** device: light, fan speed (0 to 4) and a timer button. RF is one-way, so the hood never reports its state: the values shown are the ones Gladys last sent. The remote only has a light toggle, so if someone uses the physical remote the displayed state can drift.

## Scenes and dashboards

- Triggers: _Hood speed changed_ and _Hood timer started_ (fired when the command comes from Gladys).
- Actions: _Set hood speed_, _Set hood light_, _Start hood timer_.
- Widget: _Novy hood_ shows speed and light, and offers light, boost, timer and off buttons.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-novy/issues).
