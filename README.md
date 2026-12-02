# Upscalify website

Run the site locally with Python 3:

```bash
python3 server.py
```

Open [http://localhost:8000](http://localhost:8000). The server uses port `8000` by default and binds to all network interfaces, so other devices on the same local network can open `http://<this-computer-ip>:8000`. Find this computer's local IP address in its network settings.

To use a different port, set `PORT` when starting the server:

```bash
PORT=8080 python3 server.py
```

Access from outside your local network requires router port forwarding and firewall configuration. Exposing a service to the public internet has security implications; this server is intended for local development.
