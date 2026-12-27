# Network basics
A computer network is a group of devices (**nodes**) that share data over **links**, wired or wireless. A **protocol** is a set of rules both sides follow.

## Data flow
| Mode | Direction | Example |
| Simplex | One way | Keyboard |
| Half duplex | Both ways, one at a time | Walkie-talkie |
| Full duplex | Both ways together | Phone call |

## Types of network
| Type | Covers | Example |
| PAN | A room | Bluetooth earbuds |
| LAN | A building | Office Wi-Fi |
| CAN | A campus | University network |
| MAN | A city | City cable network |
| WAN | Countries | The internet |

## Client-server and peer-to-peer
| | Client-server | Peer-to-peer |
| Control | Central server | Every node is both |
| Security | Easier to manage | Harder |
| Cost | Higher | Lower |
| Example | Web, email | BitTorrent, blockchain |

## One to whom
- **Unicast**: one receiver. **Multicast**: a chosen group. **Broadcast**: everyone on the LAN. **Anycast**: the nearest of several, used by CDNs.

- **End nodes**: PC, phone, printer, server. **Intermediary nodes**: router, bridge, modem.
- **Uses**: communication, sharing resources, remote access, working together.

## What makes a good network
Fault tolerance (keeps working after a failure), scalability, quality of service, and security.

## What a protocol defines
Message encoding, format and encapsulation, timing, size, and delivery options.

## Network types in more detail
| | PAN | LAN | CAN | MAN | WAN |
| Range | 1 to 100 m | up to 2 km | 1 to 5 km | 5 to 50 km | above 50 km |
| Technology | Bluetooth, Zigbee | Ethernet, Wi-Fi | Ethernet, fibre | Metro Ethernet, MPLS | Leased line, satellite |
| Owner | Private | Private | Private | Either | Either |
| Cost and errors | Lowest | Low | Medium | High | Highest |

The ranges are typical values, not strict limits.

Q: Which scales better, client-server or peer-to-peer?
A: Client-server is easier to manage and scales by adding servers behind a load balancer. Peer-to-peer gains capacity as peers join, which suits file sharing, but it is harder to secure and control.
Q: Give a real example of broadcast and multicast.
A: ARP and DHCP discovery use broadcast on a LAN. IPTV inside a provider's network uses multicast.

# Topologies and switching
| Topology | Shape | Good | Bad |
| Bus | One shared cable | Cheap | Cable breaks, all stop |
| Ring | A closed loop | Orderly | One failure can stop it |
| Star | All to a central switch | Easy to fix | Centre is a single point of failure |
| Mesh | Everyone to everyone | Very reliable | Expensive |
| Tree | Stars joined in levels | Grows well | Backbone failure |
| Hybrid | A mix | Flexible | Complex |

A full mesh of n devices needs `n(n - 1) / 2` links. Star is the usual choice in homes and offices.

## Switching
| | Circuit | Message | Packet |
| Path | Reserved | None | None, or a virtual circuit |
| Unit | Continuous stream | Whole message | Small packets |
| Used in | Old phone calls | Early email style | The internet |

Packet switching has two forms: **datagram**, where each packet finds its own way (IP), and **virtual circuit**, where all packets follow one set path (ATM, Frame Relay).

**Physical** topology is how devices are placed. **Logical** topology is how data flows. A ring usually passes a token in one direction.

## Switching in more detail
- **Circuit**: connect, transfer, disconnect. The path is reliable but wasted when idle.
- **Message**: each node stores the whole message, then forwards it. Too slow for live use.
- **Packet**: small packets are stored and forwarded. It handles bursts well, but packets can be delayed or lost.

| | Datagram | Virtual circuit |
| Setup | None | Path set up first |
| Route | Each packet may differ | Same for all |
| Address in packet | Full destination | Short circuit number |
| Order | Can change | Kept |

Q: Why does the internet use packet switching?
A: Links are shared, so bandwidth is not wasted when a user is silent, and packets can go around a failed link. The price is variable delay and possible loss.

# Network devices
| Device | Layer | What it does |
| Repeater | 1 | Rebuilds a weak signal |
| Hub | 1 | Copies data to every port |
| Bridge | 2 | Joins two LAN segments by MAC address |
| Switch | 2 | Sends a frame only to the right port |
| Router | 3 | Joins networks and routes by IP |
| Gateway | Up to 7 | Translates between different systems |
| Firewall | 3 to 7 | Allows or blocks traffic by rules |
| IDS | 3 to 7 | Detects and alerts, does not block |

- An amplifier boosts noise too; a repeater rebuilds a clean signal.
- A **modem** converts between digital data and the line's signal.
- Cables: twisted pair (offices), coaxial (cable TV), fibre (fast and long distance, uses light).

## Domains
| | Collision domain | Broadcast domain |
| Hub | One for all ports | One |
| Switch | One per port | One, unless you use VLANs |
| Router | One per port | One per port |

| | Repeater | Amplifier |
| Signal | Rebuilt clean | Made stronger |
| Noise | Removed | Made stronger too |

- **NIC**: the card that connects a device to a network. It holds the **MAC address**.
- **WAP**: lets wireless devices join a wired network.
- A gateway example is a VoIP gateway, which joins IP calls to the phone network.
- **NIDS** watches a whole network (Snort). **HIDS** watches one machine (OSSEC).

## Bridges
| | Static | Transparent (dynamic) |
| MAC table | Set by hand | Learned from traffic |
| New device | Needs an update | Found automatically |
| At the start | No flooding needed | Floods until it learns |

If M1 and M3 are on the same side, the bridge does not forward the frame. If M7 is on the other side, it does.

## Why signals need help
A signal gets weaker over distance. This is **attenuation**, and it is why repeaters exist. **UTP** (unshielded twisted pair) is the usual office cable: twisting the wires cuts interference.

! A switch learns: it reads the source MAC of each frame and remembers the port. If it does not know the destination, it floods the frame to all other ports.

Q: How is a switch different from a hub?
A: A hub repeats everything to everyone, so devices share bandwidth and can collide. A switch sends to one port only, so it is faster and more private.
Q: How is a router different from a switch?
A: A switch works inside one network with MAC addresses. A router connects networks with IP addresses.
Q: Can a firewall stop threats from inside the network?
A: Only for traffic that passes through it. A border firewall does not see traffic between two inside machines; you need host firewalls or internal segments.
Q: IDS or IPS?
A: An IDS watches and alerts. An IPS sits in the path and can block.

# OSI and TCP/IP models
| No. | Layer | Data unit | Job | Examples |
| 7 | Application | Data | Services for users | HTTP, DNS, SMTP |
| 6 | Presentation | Data | Format, encrypt, compress | JPEG, encoding |
| 5 | Session | Data | Start, manage and end sessions | RPC, NetBIOS |
| 4 | Transport | Segment | Process to process | TCP, UDP |
| 3 | Network | Packet | Routing between networks | IP, ICMP |
| 2 | Data link | Frame | One hop, MAC address | Ethernet, switch |
| 1 | Physical | Bits | Signals on the medium | Cable, hub |

From layer 7 down to 1: **A**ll **P**eople **S**eem **T**o **N**eed **D**ata **P**rocessing.

## TCP/IP model
The model really used has four layers: Application (OSI 5, 6, 7), Transport, Internet, and Network access (OSI 1, 2).

**Encapsulation**: each layer adds its header on the way down, and removes it on the way up.

## Services of each layer
| Layer | Services |
| Application | Email, web, file transfer, name lookup |
| Presentation | Translation, compression, encryption |
| Session | Set up, synchronise with checkpoints, control who talks, resume |
| Transport | Port-to-port delivery, reliability, flow and congestion control, multiplexing |
| Network | IP addressing, routing, fragmentation |
| Data link | Framing, MAC addressing, error and flow control, access control |
| Physical | Bits, encoding, modulation |

## Session layer
Checkpoints let a long transfer continue from the last safe point. In half duplex a **token** decides who may send. After a break it can **restart** from a saved point, **abandon** the work, or **set** new points.

## Compression
**Lossless** gives back the exact original (ZIP, PNG). **Lossy** drops detail for a smaller size (JPEG, MP3).

! Do not only list the layers. Explain one message going down and up. TLS does not fit one OSI layer neatly; it runs between TCP and the application.

Q: What do the session and presentation layers do?
A: Session opens, manages and closes a conversation and can add checkpoints. Presentation translates formats, compresses and encrypts. In TCP/IP the application handles both.

# Physical and data link layers
The **physical layer** sends bits as signals: encoding, and modulation onto a carrier wave.

The **data link layer** moves frames across one link. It has two parts: **LLC** (flow and error control) and **MAC** (addresses and access to the medium).

## Framing
The receiver must know where a frame starts and ends. Fixed-size frames need no marker. Variable-size frames use a length field or a marker, with **byte stuffing** or **bit stuffing** so data is not mistaken for the marker.

## Error control
| Method | Can do |
| Single parity bit | Detect an odd number of flipped bits |
| 2D parity | Detect more, and correct one bit |
| Checksum | Detect; simple sum, used in IP, TCP, UDP |
| CRC | Detect burst errors very well; used in Ethernet |
| Hamming code | Correct a single-bit error |

In Hamming code, parity bits sit at positions 1, 2, 4, 8. The failing checks add up to the position of the wrong bit.

## Ethernet frame
Preamble 7 bytes, start marker 1, destination MAC 6, source MAC 6, type or length 2, data 46 to 1500, CRC 4. The smallest frame is 64 bytes, not counting the preamble and start marker.

- **Encoding** turns data into signals. **Modulation** puts data on a carrier wave, and demodulation takes it off.
- **Point-to-point** links join two devices. **Multipoint** links are shared by many.

A frame has a flag, a header (MAC addresses), the payload and a trailer (error check).

## Error control in more detail
- **Even parity**: add a bit so the number of 1s is even. Data 1011 has three 1s, so the parity bit is 1.
- **Backward correction**: detect the error and ask for the data again.
- **Forward correction**: carry enough extra bits to fix it without asking.

In an Ethernet source address the lowest bit of the first byte is 0 (unicast). A multicast destination has 1 there. Short data is padded to 46 bytes.

Q: Why does a device need both a MAC and an IP address?
A: The IP address finds the network anywhere in the world and can change. The MAC address delivers the frame on the local link. At each hop the MAC addresses change, while the IP addresses stay the same (unless NAT changes them).
Q: How does a checksum differ from CRC?
A: A checksum adds values, so some errors cancel out. CRC uses polynomial division and catches almost all burst errors. CRC is common in hardware, checksum in software.

# Flow control and sliding window
Flow control stops a fast sender from flooding a slow receiver.

| | Stop-and-wait | Go-Back-N | Selective repeat |
| Sender window | 1 | N | N |
| Receiver window | 1 | 1 | N |
| After a loss | Send that frame again | Send it and all after it | Send only that one |
| ACK | Each frame | Cumulative | Each frame |
| Receiver buffer | None | None | Needed |

- Stop-and-wait efficiency = `1 / (1 + 2a)`, where `a = propagation time / transmission time`.
- With k-bit sequence numbers, the largest window is `2^k - 1` for Go-Back-N and `2^(k-1)` for selective repeat.

**Problems in stop-and-wait**: lost data, a lost ACK, or a late ACK. Timers and sequence numbers solve them.

## Go-Back-N example
The window is 4 and the sender has sent frames 0, 1, 2, 3.
1. ACK 0 arrives, so the window slides and frame 4 goes out.
2. ACK 1 arrives, so frame 5 goes out.
3. Frame 2 is lost. The receiver throws away 3, 4 and 5, because they are out of order.
4. The timer ends. The sender sends 2, 3, 4 and 5 again.

Selective repeat would keep 3, 4 and 5 and ask only for 2. It can send a **NACK** for the missing frame.

! Which one does TCP use? A mix: cumulative ACKs like Go-Back-N, but it buffers out-of-order data and, with SACK, resends only what is missing.

Q: What is the difference between flow control and congestion control?
A: Flow control protects the receiver, using its advertised window. Congestion control protects the network, using the sender's own congestion window. The sender obeys the smaller one.

# Sharing the medium (MAC)
When many devices share one channel, rules decide who talks.

## Random access
| Protocol | Idea | Risky time |
| Pure ALOHA | Send any time | 2 × frame time |
| Slotted ALOHA | Send only at the start of a slot | 1 × frame time |
| CSMA | Listen first | Propagation time |
| CSMA/CD | Listen while sending, stop on collision | Old shared Ethernet |
| CSMA/CA | Wait, back off, then send; expects an ACK | Wi-Fi |

Best efficiency is about 18% for pure ALOHA and 37% for slotted.

CSMA kinds: **1-persistent** sends as soon as the line is free, **p-persistent** sends with probability p, **0-persistent** waits for its assigned turn.

CSMA/CD needs `transmission time ≥ 2 × propagation time`, so a sender still hears the collision. This is why Ethernet has a minimum frame size.

## Controlled access
Reservation, polling (a controller asks each device) and token passing (only the token holder sends).

## Channel division
| FDMA | TDMA | CDMA |
| Own frequency | Own time slot | Own code, all at once |
| Radio | 2G GSM | 3G |

In ALOHA, a station that gets no ACK waits a **random back-off time** and tries again.

After a collision, CSMA/CD sends a **jam signal**, waits a random time and retries. Modern switched, full-duplex Ethernet has no collisions, so it is not used there.

## CSMA/CA step by step
1. Listen. If the channel is idle, wait a short gap called the **IFS**.
2. Pick a random back-off from the **contention window**. Pause the timer whenever the channel is busy.
3. Send the frame.
4. Wait for the ACK. If none comes, double the window and try again.

## Controlled access in detail
| Way | How it works |
| Reservation | Stations book slots in a reservation frame first |
| Polling | A primary asks each station in turn |
| Token passing | Only the token holder sends; a lost token is made again |

After each collision the range of random waits doubles. This is **exponential back-off**.

## Splitting the channel
| Way | Good | Bad |
| FDMA | Everyone sends at once | Bandwidth is lost in guard bands |
| TDMA | Full bandwidth in each slot | Needs exact timing; empty slots are wasted |
| CDMA | Same time and frequency, separated by codes | Needs careful power control |

Q: Why does Wi-Fi use collision avoidance and not detection?
A: A radio cannot reliably hear others while it is sending, and two devices may both reach the access point but not each other (the hidden terminal problem). So Wi-Fi tries to avoid collisions and waits for an ACK.

# IP addressing and subnetting
IPv4 has 32 bits, IPv6 has 128.

| Class | First number | Network bits | Hosts per network |
| A | 0-127 | 8 | 16,777,214 |
| B | 128-191 | 16 | 65,534 |
| C | 192-223 | 24 | 254 |
| D | 224-239 | - | Multicast |
| E | 240-255 | - | Reserved |

`0.x.x.x` and `127.x.x.x` (loopback) are not given to normal networks.

We subtract 2 hosts because the first address names the network and the last is broadcast. Classes waste addresses, so today we use **CIDR**: `192.168.1.0/28` means 28 network bits.

## Subnetting by example
Split `192.168.1.0/24` into 4 subnets. Borrow 2 bits, because 2² = 4, so it becomes `/26`.
- Block size: 256 - 192 = 64
- Usable hosts: 2⁶ - 2 = 62

| Subnet | Usable hosts | Broadcast |
| 192.168.1.0 | .1 to .62 | .63 |
| 192.168.1.64 | .65 to .126 | .127 |
| 192.168.1.128 | .129 to .190 | .191 |
| 192.168.1.192 | .193 to .254 | .255 |

**FLSM** uses one size for all subnets. **VLSM** sizes each to its need and wastes less.

## Private addresses and NAT
Private ranges: `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`. They are not routed on the internet. **NAT** on the router swaps the private address and port for its public one, and keeps a table to send replies back.

## Classes in full
| Class | First bits | Default mask | Networks |
| A | 0 | 255.0.0.0 | 2⁷ = 128 |
| B | 10 | 255.255.0.0 | 2¹⁴ = 16,384 |
| C | 110 | 255.255.255.0 | 2²¹ = 2,097,152 |
| D | 1110 | None | Multicast |
| E | 1111 | None | Research |

Address AND mask = network id. For example, `172.16.5.4` AND `255.255.0.0` = `172.16.0.0`.

**Why classes failed**: A and B are too big for most companies, C is too small for many, and D and E cannot be given to hosts.

## Rules for a CIDR block
1. The addresses are next to each other.
2. The size is a power of 2.
3. The first address is divisible by the size.

## VLSM example
Needs of 100, 50 and 20 hosts from `192.168.1.0/24`, largest first:

| Need | Subnet | Usable hosts |
| 100 | 192.168.1.0/25 | 126 |
| 50 | 192.168.1.128/26 | 62 |
| 20 | 192.168.1.192/27 | 30 |

! Practise one subnet question until it takes under a minute. "How many hosts in a /27?" is 2⁵ - 2 = 30.

Q: Can a device with a private IP reach the internet?
A: Not directly. NAT replaces its address with a public one, so outgoing connections work. Outside machines cannot start a connection to it without port forwarding.
Q: How does subnetting help?
A: It keeps broadcasts small, separates departments for security, and hands out addresses to match real need.

# IPv4 and IPv6 headers
| | IPv4 | IPv6 |
| Address | 32-bit | 128-bit |
| Header | 20 to 60 bytes | Fixed 40 bytes |
| Checksum | Yes | No, so routers work faster |
| Fragmentation | Routers and sender | Sender only |
| Extra options | In the header | Extension headers |
| Lifetime | TTL | Hop limit |
| Broadcast | Yes | No, uses multicast |

## IPv4 fields worth knowing
- **TTL**: each router lowers it by one; at zero the packet is dropped. This stops endless loops.
- **Protocol**: what is inside: TCP is 6, UDP is 17, ICMP is 1.
- **Identification, flags, offset**: used to split and rebuild packets. DF means do not fragment, MF means more fragments follow. The offset counts in units of 8 bytes.

## IPv4 header in full
| Field | Bits | Purpose |
| Version | 4 | 4 |
| Header length | 4 | In 4-byte words, 5 to 15 |
| Type of service | 8 | Priority |
| Total length | 16 | Header + data, up to 65,535 bytes |
| Identification | 16 | Groups the fragments of one packet |
| Flags | 3 | Reserved, DF, MF |
| Fragment offset | 13 | Position, in 8-byte units |
| TTL | 8 | Hops left |
| Protocol | 8 | TCP, UDP, ICMP |
| Header checksum | 16 | Checks the header only |
| Source, destination | 32 each | Addresses |
| Options | Varies | Rarely used |

## IPv6 header in full
| Field | Bits | Purpose |
| Version | 4 | 6 |
| Traffic class | 8 | Priority |
| Flow label | 20 | Marks packets of one flow |
| Payload length | 16 | Data after the header, with extensions |
| Next header | 8 | TCP, UDP or an extension header |
| Hop limit | 8 | Like TTL |
| Source, destination | 128 each | Addresses |

Extension headers cover hop-by-hop options, routing, fragments and security.

Q: How does traceroute work?
A: It sends packets with TTL 1, 2, 3 and so on. Each router that drops one replies with an ICMP "time exceeded" message, which shows the path.
Q: Why do we need IPv6 if NAT exists?
A: IPv4 has about 4.3 billion addresses, which is not enough. NAT delays the problem but complicates direct connections. IPv6 gives every device its own address.

# Routing, ARP and ICMP
Routing picks a path; **forwarding** moves a packet to the next hop using the routing table. The most specific match wins (longest prefix match).

Static routes are set by hand and suit small networks. Dynamic routes update themselves.

| | Distance vector | Link state | Path vector |
| Example | RIP | OSPF | BGP |
| Knows | Distance through neighbours | The whole map | The full path of networks |
| Algorithm | Bellman-Ford | Dijkstra | Policy rules |
| Used | Small networks | Inside a company | Between providers |
| Updates | Periodic | When something changes | When something changes |

**Count to infinity**: in distance vector routing, a dead route can keep growing by one hop as routers believe each other. RIP treats 16 hops as unreachable. Split horizon and route poisoning also help.

## ARP
Finds the MAC address for a known IP on the same LAN.
1. Check the ARP cache.
2. If missing, broadcast "who has this IP?"
3. The owner replies directly with its MAC.
4. Save it and send the frame.

| | Static route | Dynamic route |
| Set by | An admin | A protocol |
| After a failure | Needs a manual change | Adapts by itself |
| Resources | Low | Higher |

**Intra-domain** routing stays inside one autonomous system (RIP, OSPF). **Inter-domain** routing joins them (BGP).

## Protocols compared
| | Good | Bad |
| RIP | Simple, light | Slow to settle, hop count only, small networks |
| OSPF | Fast, no loops, scales | More memory, CPU and setup |
| BGP | Runs the internet, fine policy control | Complex; one mistake can spread widely |

OSPF finds neighbours with **Hello** messages and keeps three tables: neighbour, topology and routing.

- **EIGRP** is a Cisco protocol for inside one network. It settles quickly and looks at bandwidth and delay, not only at hops.
- **Multi-homing** means a network connects to two or more providers. BGP supports it, so traffic can move if one fails.

! If the destination is on another network, you ARP for the **router's** MAC, not the destination's.

Q: How does a router choose the best path?
A: It uses the longest matching prefix in its table. The table is built by protocols that compare a cost: hops for RIP, link cost for OSPF, policy and path for BGP.
Q: What does ping use?
A: ICMP echo request and reply. It has no port number, because it is not TCP or UDP.

# TCP
TCP gives reliable, ordered, two-way delivery between two programs. A **socket address** is IP + port: the IP finds the machine and the port finds the program.

## How it stays reliable
Sequence numbers, ACKs, retransmission, checksum, flow control and congestion control. The ACK number is always the **next byte expected**.

## Three-way handshake
```text
Client → Server   SYN      seq = 9000
Server → Client   SYN-ACK  seq = 3000, ack = 9001
Client → Server   ACK      seq = 9001, ack = 3001
```
It proves both sides can send and receive, and agrees on starting numbers.

## Closing
Usually four steps: FIN, ACK, FIN, ACK, because each direction closes on its own. If the server has nothing left to send, it joins its ACK and FIN, making three.

The side that closes first waits in **TIME_WAIT**, so a lost last ACK can be sent again and old packets die out.

## Congestion control
1. **Slow start**: the window doubles each round trip.
2. **Congestion avoidance**: after a threshold, it grows by one segment per round trip.
3. **Fast retransmit**: three duplicate ACKs mean a loss, so resend without waiting.
4. **Fast recovery**: halve the window and continue. After a timeout, start again from the beginning.

## Header
20 to 60 bytes: ports, sequence and ACK numbers, window, checksum and flags. **SYN** starts, **FIN** ends, **RST** aborts, **ACK** confirms, **PSH** pushes data now, **URG** marks urgent data.

## Features
- **Byte stream**: data is one flow of bytes, cut into segments.
- **Full duplex**: both sides send at once.
- **Piggybacking**: an ACK travels with outgoing data to save a segment.
- **Multiplexing**: port numbers let many apps share one connection to the network. `192.168.1.10:80` is the web server and `192.168.1.10:21` is FTP on the same machine.

## Header in full
| Field | Bits | Purpose |
| Source and destination port | 16 each | Which programs |
| Sequence number | 32 | First byte in this segment |
| Acknowledgement number | 32 | Next byte expected |
| Header length | 4 | In 4-byte words |
| Flags | 1 each | SYN, ACK, FIN, RST, PSH, URG |
| Window size | 16 | Free space at the receiver |
| Checksum | 16 | Errors; required |
| Urgent pointer | 16 | Used with URG |
| Options | Varies | MSS and others |

**MSS** is the most data one segment can carry: 1500 - 20 - 20 = 1460 bytes on Ethernet. A window of 18,000 bytes with an MSS of 1,800 allows 10 segments.

## Data transfer in numbers
```text
Client → Server   seq = 21, bytes 21-30, ack = 71
Server → Client   seq = 71, bytes 71-80, ack = 31
Client → Server   ack = 81   (a pure ACK uses no sequence number)
```

## Closing in numbers
```text
Client → Server   FIN, ACK   seq = 31, ack = 91
Server → Client   FIN, ACK   seq = 91, ack = 32
Client → Server   ACK        seq = 32, ack = 92
```
SYN and FIN each use up one sequence number.

## Half-close
After one side sends FIN and gets the ACK, that side is done sending but can still receive. The other side may finish its data before it sends its own FIN.

**Demultiplexing** is the receiving side of multiplexing: the port number decides which program gets the data.

! "Why three steps and not two?" With two, the server cannot know the client got its reply, and an old delayed SYN could open a useless connection.

Q: What happens if the final ACK of the handshake is lost?
A: The client thinks it is connected, the server does not. The server resends SYN-ACK after a timeout. If the client sends data first, that data carries an ACK and completes the connection.
Q: What is a SYN flood?
A: An attacker sends many SYNs and never finishes, filling the server's queue of half-open connections. SYN cookies let the server avoid storing them.

# UDP, and TCP or UDP
UDP sends **datagrams** with an 8-byte header: source port, destination port, length, checksum. No handshake, no order, no resend, no congestion control.

| | TCP | UDP |
| Connection | Yes | No |
| Reliable and ordered | Yes | No |
| Header | 20 to 60 bytes | 8 bytes |
| Speed | More overhead | Light |
| Data | Stream of bytes | Separate messages |
| Used by | Web, email, file transfer | DNS, calls, games |

The UDP checksum is optional in IPv4 and required in IPv6.

| UDP field | Bytes | Note |
| Source port | 2 | Can be 0 if not used |
| Destination port | 2 | Required |
| Length | 2 | Header + data, at least 8 |
| Checksum | 2 | Covers header, data and part of the IP header |

The part of the IP header used in the checksum is called the **pseudo header**. The checksum is optional with IPv4 and required with IPv6.

! "Streaming uses UDP" is only half right. Live calls do. YouTube and Netflix mostly send video over HTTP, which runs on TCP, or on QUIC with HTTP/3.

Q: Which would you use for a live video call, and why?
A: UDP. A late packet is useless in a call, so skipping it is better than stopping to resend. The app hides small losses.
Q: Can you have reliability on UDP?
A: Yes, if the application adds it. QUIC does this: it runs on UDP with its own ACKs, encryption and separate streams.

# DNS and DHCP
DNS turns a name into an IP address. It usually uses UDP port 53, and TCP for large answers and zone transfers.

## Looking up a name
1. Check the browser, OS and router cache.
2. Ask the **resolver**, usually from your provider or 8.8.8.8.
3. The resolver asks a **root** server, which points to `.com`.
4. The **TLD** server points to the authoritative server.
5. The **authoritative** server gives the IP.
6. The resolver caches it for the record's TTL and replies.

| | Recursive | Iterative |
| Meaning | "Find the full answer for me" | "Tell me what you know" |
| Usually between | Your computer and the resolver | The resolver and the DNS servers |

| Record | Holds |
| A / AAAA | IPv4 / IPv6 address |
| CNAME | Another name |
| MX | Mail server |
| NS | Name servers |
| TXT | Text, e.g. proof of ownership |

## DHCP
Gives a device its IP, subnet mask, gateway and DNS server. Remember **DORA**: Discover, Offer, Request, Acknowledge. Ports 67 (server) and 68 (client).

The order of servers is **root → TLD → authoritative**. DNS lets you move a site to a new host: you change the record, and users keep the same name.

Q: You changed your site's server, but some users still reach the old one. Why?
A: Their resolvers still hold the old record until its TTL ends. Lower the TTL a day or so before a move.

# HTTP and HTTPS
HTTP is a request and response protocol on TCP port 80. It is **stateless**: each request stands alone, so sites use cookies or tokens to remember you.

| Method | Use | Safe to repeat |
| GET | Read | Yes |
| HEAD | Headers only | Yes |
| POST | Create or submit | No |
| PUT | Replace | Yes |
| PATCH | Change part | Not guaranteed |
| DELETE | Remove | Yes |

| Code | Meaning |
| 200, 201 | OK, created |
| 301, 302 | Moved permanently, temporarily |
| 304 | Not changed, use your cache |
| 400 | Bad request |
| 401, 403 | Not signed in, not allowed |
| 404 | Not found |
| 429 | Too many requests |
| 500, 502, 503 | Server error, bad gateway, unavailable |

## Versions
| Version | Change |
| 1.0 | New connection for each object: 2 round trips each |
| 1.1 | Keeps the connection open |
| 2 | Many requests at once on one connection |
| 3 | Runs on QUIC over UDP |

## HTTPS
HTTP inside **TLS**, on port 443. It gives privacy, integrity and proof of the server's identity.
1. The client says hello with the ciphers it supports.
2. The server sends its **certificate**, signed by a trusted authority.
3. They agree on a shared secret key.
4. All later data uses that key with fast symmetric encryption.

`CONNECT` asks a proxy to open a tunnel, which is how HTTPS passes through it.

| | Non-persistent (1.0) | Persistent (1.1) |
| Connection | Closed after each reply | Kept open |
| Cost per object | 2 round trips | 1 round trip after the first |

! Say why both kinds of encryption are used: asymmetric keys prove identity and help agree on a secret, and symmetric encryption is much faster for the data.

Q: What happens when you type www.google.com and press Enter?
A: The browser checks its cache, then DNS finds the IP. The machine uses ARP to reach the router. A TCP handshake is made, then a TLS handshake (with HTTP/3, QUIC does both). The browser sends GET, and the server replies, often through a load balancer. The browser then parses the HTML, fetches CSS, scripts and images, and draws the page.
Q: What is the difference between cookies, sessions and tokens?
A: A cookie is small data the browser sends with each request. A session keeps the user's data on the server, and the cookie holds only its id. A token such as a JWT carries signed data itself, so the server need not store it, but it is harder to cancel early.

# Opening a URL, step by step
The most common networking question. Give the outline first, then go deeper.

1. **Parse** the URL: scheme `https`, host `shop.com`, path `/`. Check the browser cache.
2. **DNS**: browser cache → OS cache → resolver → root → TLD → authoritative server.
3. **ARP**: find the MAC address of the router, if it is not in the cache.
4. **TCP**: SYN, SYN-ACK, ACK. One round trip.
5. **TLS**: check the certificate and agree on a key. One round trip with TLS 1.3.
6. **HTTP**: the browser sends `GET /` with its cookies.
7. **Server side**: CDN or load balancer → web server → app → cache or database.
8. **Response**: status code, headers and HTML.
9. **Render**: HTML → DOM, CSS → CSSOM, then render tree → layout → paint. More requests fetch scripts, styles and images.

| Step | Typical cost |
| DNS, not cached | 20 to 100 ms |
| TCP | 1 round trip |
| TLS 1.3 | 1 round trip (TLS 1.2 needs 2) |
| HTTP request | 1 round trip + server time |

**HTTP/3** joins TCP and TLS into one QUIC handshake, so a new connection needs one round trip in total.

! Match the depth to the job. For backend, talk about load balancers and databases. For frontend, talk about the DOM, layout and paint.

Q: The page is slow for one user only. Where do you look?
A: At things that belong to that user: distance to the server, DNS, Wi-Fi, a cold cache. If it is slow for everyone, look at the server and the database.
Q: What changes on the second visit?
A: DNS is cached, the connection may still be open, static files come from the browser cache, and a `304` answer saves the body of unchanged files.

# Proxies, load balancers and CDNs
| | Forward proxy | Reverse proxy |
| Stands in front of | Clients | Servers |
| Hides | The client | The servers |
| Use | Office filters, privacy | TLS, caching, load balancing |
| Example | Squid | Nginx, HAProxy |

## Load balancing
| Method | Idea | Good when |
| Round robin | Each server in turn | Servers and requests are alike |
| Weighted | Stronger servers get more | Servers differ |
| Least connections | The quietest server | Some requests take long |
| IP hash | Same client, same server | Sessions live on one server |

- **Layer 4** balancing uses IP and port: fast, but blind to the content.
- **Layer 7** balancing reads the request: it can send `/images` to one group and `/api` to another.
- **Health checks** remove a failed server from the list.

## CDN
A CDN stores copies of static files at **edge** servers near users. The first request for a file goes to the origin (a miss), later ones are served nearby (a hit). `Cache-Control` sets how long a copy lives, and a changed file gets a new name, such as `app.3f2a.js`.

! Is the load balancer itself a single point of failure? Yes, so run two, with one ready to take over the address.

Q: What are sticky sessions, and why avoid them?
A: The balancer sends a user always to the same server. If that server fails, the session is lost and load gets uneven. Keep sessions in a shared store such as Redis.
Q: What does an API gateway add to a reverse proxy?
A: Work for APIs: checking tokens, rate limits, routing to services and collecting metrics in one place.

# Real-time web
HTTP lets the client ask, but the server cannot start. These are the ways around that:

| Way | Direction | Good for | Cost |
| Short polling | Client asks every few seconds | Rare updates | Many empty answers |
| Long polling | Server holds the request until there is news | Old networks, simple chat | One open request per client |
| Server-sent events | Server → client | Scores, news, streamed AI answers | One way, text only |
| WebSocket | Both ways | Chat, games, shared editing | Connections must be kept and scaled |

## How a WebSocket starts
```text
Client → Server   GET /chat   Upgrade: websocket
Server → Client   101 Switching Protocols
Both ways         small frames, any time
```
It uses the same ports as HTTP (80, or 443 for `wss://`), so firewalls usually let it pass.

**Webhooks** solve the same problem between servers: "call this URL when the payment is done".

! WebSocket is not always the best answer. If only the server talks, SSE is simpler and reconnects by itself.

Q: How do you scale WebSockets to many servers?
A: Each user is connected to one server, so servers must share messages. Use a publish/subscribe system such as Redis or Kafka between them.
Q: What is the difference between a socket and a WebSocket?
A: A socket is the OS interface to TCP or UDP. A WebSocket is an application protocol that runs on top of a TCP connection.

# Network security
| | Symmetric | Asymmetric |
| Keys | One shared key | A public and a private key |
| Speed | Fast | Slow |
| Example | AES, ChaCha20 | RSA, ECC |
| Use | The data itself | Signatures, agreeing on a key |

## Three different jobs
- **Encryption** keeps data secret. It can be undone with the key.
- **Hashing** gives a fixed fingerprint. It cannot be undone. SHA-256 is common.
- **Digital signature**: a hash signed with the sender's private key. It proves who sent it and that nothing changed.

A **certificate** says "this public key belongs to this site" and is signed by a certificate authority (CA). The browser trusts a list of CAs.

## Attacks
| Attack | Idea | Defence |
| Man in the middle | Someone sits between you and the site | TLS and certificates |
| DDoS | Flood from many machines | CDN, rate limits |
| DNS spoofing | A fake DNS answer | DNSSEC, HTTPS |
| ARP spoofing | "I am the router" on the LAN | Switch checks, encryption |
| XSS | The attacker's script runs in your page | Escape output, CSP |
| CSRF | Another site uses your cookies | CSRF token, SameSite cookies |
| SQL injection | Input becomes SQL | Prepared statements |

## Same origin and CORS
An **origin** is scheme + host + port. By default, a script from one origin cannot read answers from another. With **CORS** headers, such as `Access-Control-Allow-Origin`, a server allows chosen origins.

! CORS is enforced by the **browser**. It protects users, not your API: `curl` ignores it, so you still need authentication.

Q: What is forward secrecy?
A: Each connection uses a fresh key, which is thrown away later. Someone who records traffic today and steals the server's private key next year still cannot read it. TLS 1.3 always works this way.
Q: What is the difference between authentication and authorisation?
A: Authentication checks who you are (401 if it fails). Authorisation checks what you may do (403 if it fails).
Q: XSS or CSRF: what is the difference?
A: XSS runs the attacker's code inside your site. CSRF makes the user's browser send a request to your site from another one, using the cookies it already has.

# Other application protocols
| Protocol | Port | Use |
| FTP | 21 control, 20 data | Files; use SFTP or FTPS for security |
| SSH | 22 | Secure remote login |
| Telnet | 23 | Remote login with no encryption; avoid |
| SMTP | 25, 587 | Send email |
| DNS | 53 | Names to addresses |
| DHCP | 67, 68 | Give out addresses |
| HTTP / HTTPS | 80 / 443 | Web |
| POP3 | 110 | Download email |
| IMAP | 143 | Keep email in sync on all devices |
| NFS | 2049 | Remote files as if local |

FTP is **out-of-band**: commands and data use separate connections. HTTP is in-band.

## Email path
Your app → SMTP → your mail server → SMTP → the other mail server → IMAP or POP3 → the reader.

## VPN
A VPN makes an encrypted tunnel to a VPN server. Others on the same Wi-Fi cannot read your traffic, and sites see the VPN's address.
- Good: safe access to company systems, privacy on public Wi-Fi.
- Limits: it adds delay, and you must trust the VPN provider.

In FTP, the control connection (21) stays open and a data connection opens for each transfer. FTP is **stateful**: it remembers the session.

| | SMTP | POP3 | IMAP |
| Job | Send (push) | Download (pull) | Sync |
| Mail stays on server | Not applicable | Often removed | Yes |
| Several devices | Not applicable | Poor | Good |

Q: POP3 or IMAP?
A: IMAP keeps mail on the server, so every device shows the same state. POP3 downloads it, and often removes it, which suits one device.

# Delays
| Delay | Meaning | Depends on |
| Transmission | Push all bits onto the link: `L / B` | Packet size, bandwidth |
| Propagation | Travel along the link: `distance / speed` | Distance |
| Queueing | Wait in a router's buffer | Traffic |
| Processing | Read the header, choose the port | Router speed |

Total for one hop = transmission + propagation + queueing + processing.

## Example
A 1,500-byte packet on a 10 Mbps link that is 2,000 km long, with signal speed 2 × 10⁸ m/s:
- Transmission: 12,000 bits / 10,000,000 = 1.2 ms
- Propagation: 2,000,000 m / 200,000,000 = 10 ms
- Total: 11.2 ms, ignoring the other two

| Delay | Goes up with | Goes down with |
| Transmission | Bigger packets | More bandwidth |
| Propagation | More distance | Faster medium |
| Queueing | Traffic bursts, long queues | More links |
| Processing | Busy router | Faster CPU |

Queueing and processing have no fixed formula. Exam questions often ignore both, so total = transmission + propagation.

A 20-bit packet on a 1 bit-per-second link takes 20 seconds to transmit.

! More bandwidth lowers only transmission delay. It cannot make a signal cross the ocean faster; that is why CDNs move the content closer.

Q: Which delay grows when the network is congested?
A: Queueing delay. When buffers are full, packets are dropped.
Q: What is the difference between bandwidth, throughput and latency?
A: Bandwidth is the maximum rate, throughput is the rate you really get, and latency is how long one piece of data takes to arrive.
