# Alexa power control

[Documentation](README.md) · [Português](../ALEXA.md)

Nexus uses a local Hue-compatible bridge to expose one light named **Iluminação Nexus**. It supports power on/off only and is disabled by default. No separate Hue bridge or Nexus cloud account is needed. Your compatible Echo and awake PC must share the local network.

1. On the PC, open **Connections** and enable **Amazon Alexa**.
2. Check that the local bridge is active. Its default HTTP port is 80; discovery uses UDP 1900.
3. Open **Find Echo for 2 minutes**.
4. In the Alexa app, add **Philips Hue Bridge V1 (round)**.
5. Verify that the address discovered by Nexus belongs to your Echo, then authorize it.
6. Check that **Iluminação Nexus** appears in Alexa and test explicit on/off commands using the full light name.

Repeat with another discovery window if necessary. Old duplicate Nexus lights can be removed from the Alexa app before rediscovery. DHCP reservations for the PC and Echo help keep their addresses stable.

## What changes

The light's power changes; RGB colors, saved brightness, effects and individual power settings stay in Nexus. Components previously switched off remain off when master power is restored.

The bridge advertises virtual brightness for Hue compatibility. That value does not represent or change physical RGB brightness. A brightness-only request preserves power; use explicit on/off commands. Protocol response tests cannot prove what a specific Echo will announce aloud.

## Hue v1 compatibility (v1.0.2)

In addition to virtual brightness (separate from physical RGB brightness; only explicit `on` changes power), the local bridge now provides:

- **Standard `LWB010` (`Hue white lamp`) descriptor**, replacing `HASS123` while preserving bridge UUID, `bridgeId`, light `uniqueid`, and `state` keys.
- **Multi-transport reachability (`reachable`)** reflecting consolidated hardware connectivity (`OpenRGB`, native USB-HID keyboards, and `WLED`) rather than the OpenRGB socket alone.
- **HTTP/1.1 keep-alive and anti-cache headers** (`Cache-Control: no-store, no-cache...`, `Pragma: no-cache`, and explicit `Content-Length` on `description.xml` and JSON responses).
- **Additional Hue v1 endpoints** (`/lights/new`, `/groups/0`, `/capabilities`, `/schedules`, `/sensors`, `/rules`, `/resourcelinks`), keeping unrecognized paths as `404` with the fixed label **Unknown Hue route**.
- **Recent Echo requests list** under **Connections → Recent Echo requests** showing method, fixed route label, HTTP status, reachability, and response time for the last 8 session requests.

## HTTPS fast reject on port 443 (v1.0.3)

Recent Echo firmware tries HTTPS on port `443` twice (`5 s + 5 s = 10 s`) before falling back to HTTP on port `80`. When Windows Firewall stealth mode silently drops port `443`, commands hit a 10-second delay, time out aloud, and cause the Echo to queue a rollback `PUT` to turn the light back off ~20 s later.

Starting with `v1.0.3`, when the HTTP bridge runs on port `80`:

- A best-effort TCP listener on port `443` immediately closes connections with `TCP RST` (`socket.resetAndDestroy()`), with no TLS handshake or payload read. If another program already owns port `443`, HTTP on port `80` keeps running normally.
- The installer adds the `Nexus RGB — Alexa HTTPS (recusa rápida)` firewall rule (`Inbound`, `Allow`, `LocalSubnet`, `EdgeTraversalPolicy Block`, scoped to Nexus's `node.exe`) only when Alexa uses port `80`, and removes it when switching ports or uninstalling.
- UPnP `deviceType` uses `urn:schemas-upnp-org:device:Basic:1` (searches remain case-insensitive).
- **Recent Echo requests** displays `on`/`off` on `PUT` rows and `TLS · HTTPS fast reject (443) · RST` entries.

On the maintainer's physical Echo validation test, the full cycle (`2× 443` + `PUT` + `2× 443` + `GET`) dropped from **`20,035 ms`** to **`47 ms`**, with no spoken error and no automatic shutoff.

## When discovery or commands fail

- Check the Echo model/firmware and local network isolation. Not all Echo combinations support the same Hue emulation behavior.
- Check **Connections** for bridge errors and recent discovery/query activity.
- Use **Configure ports…** in the tray if another application occupies the bridge HTTP port. Some Echos require port 80; changing it does not guarantee compatibility.
- If lights respond but Alexa announces failure, record both outcomes separately. A spoken failure is not evidence that the LEDs rejected the power command, and a successful HTTP response does not guarantee correct speech.
- Avoid broad voice names that collide with other Alexa devices or routines.

This integration is not certified by Amazon or Philips. Echo's own speech and remote features may depend on Amazon services and Internet access. Nexus does not expose router ports or provide an external tunnel.
