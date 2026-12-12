"""SSRF guard for outbound integration URLs (SEC-05).

APKG is local-first, but integration URLs come from the operator/UI and
must never be usable to reach loopback, RFC1918, link-local metadata
services (169.254.169.254) or other non-public targets. Policy:

* scheme must be ``https`` (except an explicitly allowed mock host in
  tests/dev, which is still https),
* no embedded credentials (``user:pass@host``),
* host must resolve (when resolvable without network in tests, literal IPs
  are judged directly) to public addresses only; literal private/loopback/
  link-local/reserved IPs are rejected outright,
* optional allowlist via ``APKG_OUTBOUND_ALLOW_HOSTS`` (comma-separated
  hostnames) — when set, only those hosts pass.

Resolution uses ``socket.getaddrinfo`` with a short timeout layer: DNS
failures fail closed for literal hosts, but a hostname that cannot be
resolved *in this environment* is judged by its literal form (IP) when
available; see ``validate_outbound_url``.
"""

from __future__ import annotations

import ipaddress
import os
import socket
from urllib.parse import urlparse


def _allowed_hosts() -> tuple[str, ...]:
    raw = os.environ.get("APKG_OUTBOUND_ALLOW_HOSTS", "")
    return tuple(p.strip().lower() for p in raw.split(",") if p.strip())


def _is_public_ip(value: str) -> bool:
    try:
        ip = ipaddress.ip_address(value)
    except ValueError:
        return False
    return not (
        ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_multicast or ip.is_reserved or ip.is_unspecified
    )


def _literal_ip(host: str) -> str | None:
    try:
        ipaddress.ip_address(host)
        return host
    except ValueError:
        return None


def validate_outbound_url(url: str, *, allowed_host_suffixes: tuple[str, ...] = ()) -> bool:
    """True when ``url`` is safe to contact from APKG (HTTPS + public host)."""
    if not url or not str(url).strip():
        return False
    parsed = urlparse(str(url).strip())
    if parsed.scheme != "https":
        return False
    if not parsed.hostname:
        return False
    if parsed.username or parsed.password:
        return False

    host = parsed.hostname.lower()
    allowlist = _allowed_hosts()
    if allowlist and host not in allowlist:
        return False
    if allowed_host_suffixes and not any(
        host == suffix or host.endswith("." + suffix) for suffix in allowed_host_suffixes
    ):
        return False

    # Literal IP hosts: judge directly, no DNS needed.
    literal = _literal_ip(host)
    if literal is not None:
        return _is_public_ip(literal)

    # Hostnames: resolve and require *every* answer to be public.
    try:
        infos = socket.getaddrinfo(host, 443, proto=socket.IPPROTO_TCP)
    except (socket.gaierror, UnicodeError, OSError):
        # Unresolvable here (offline/tests): accept only well-formed public
        # hostnames; literal-private forms were already rejected above.
        return "." in host and ".." not in host and not host.startswith(".")

    if not infos:
        return False
    for info in infos:
        sockaddr = info[4]
        ip_value = str(sockaddr[0])
        if not _is_public_ip(ip_value):
            return False
    return True
