<p align="center">
  <img src="docs/banner.svg" alt="osos: a Round Robin timeline with a pink playhead" width="100%">
</p>

<p align="center">
  <b>CPU scheduling, played out tick by tick.</b><br>
  <sub>Pick an algorithm. Edit the workload. Press play. Watch who gets the CPU, and why.</sub>
</p>

<br>

```
  ready  ┃ P4  P3  P2 ┃ ──▶ ┃ P1 ┃ cpu        fcfs · t = 3 · P4 arrives
```

<br>

| &nbsp; | Algorithm | In one line |
| :---: | :--- | :--- |
| `01` | **First Come, First Served** | First in line. First served. |
| `02` | **Shortest Job First** | Small jobs. Big wins. <sub>`soon`</sub> |
| `03` | **Shortest Remaining Time First** | Always the shortest. Even mid-run. <sub>`soon`</sub> |
| `04` | **Priority Scheduling** | Importance, respected. |
| `05` | **Round Robin** | Everyone gets a turn. |

<br>

<table>
<tr>
<td width="33%" valign="top">

**▶ Play it**

Step, scrub or run the clock. Processes slide from the ready queue onto the CPU, with a soft tick for every move.

</td>
<td width="33%" valign="top">

**✎ Break it**

Change arrivals, bursts, priorities or the quantum. The schedule redraws instantly.

</td>
<td width="33%" valign="top">

**∑ Read it**

Completion, turnaround and waiting time fill in as the clock reaches them.

</td>
</tr>
</table>

<br>

## Run it

```sh
bun install
bun run dev
```

<br>

<p align="center">
  <sub>Built with Svelte · <a href="docs/design.md">design</a> · <a href="docs/conventions.md">conventions</a></sub>
</p>
