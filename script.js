document.addEventListener('DOMContentLoaded', function() {
    const algorithmSelect = document.getElementById('algorithm');
    const numProcessesInput = document.getElementById('numProcesses');
    const timeQuantumContainer = document.getElementById('timeQuantumContainer');
    const generateInputsBtn = document.getElementById('generateInputs');
    const processInputsDiv = document.getElementById('processInputs');
    const form = document.getElementById('schedulingForm');
    const processTableBody = document.querySelector('#processTable tbody');
    const averagesDiv = document.getElementById('averages');
    const ganttChartDiv = document.getElementById('ganttChart');

    algorithmSelect.addEventListener('change', function() {
        if (this.value === 'rr') {
            timeQuantumContainer.style.display = 'block';
        } else {
            timeQuantumContainer.style.display = 'none';
        }
    });

    generateInputsBtn.addEventListener('click', function() {
        const numProcesses = parseInt(numProcessesInput.value);
        if (isNaN(numProcesses) || numProcesses < 1) {
            alert('Please enter a valid number of processes.');
            return;
        }

        processInputsDiv.innerHTML = '';
        for (let i = 0; i < numProcesses; i++) {
            const processDiv = document.createElement('div');
            processDiv.className = 'process-input';
            processDiv.innerHTML = `
                <h4>Process ${i + 1}</h4>
                <label>Arrival Time: <input type="number" class="at" min="0" required></label>
                <label>Burst Time: <input type="number" class="bt" min="1" required></label>
            `;
            processInputsDiv.appendChild(processDiv);
        }
    });

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        const algorithm = algorithmSelect.value;
        const processes = [];
        const processInputs = document.querySelectorAll('.process-input');

        processInputs.forEach((input, index) => {
            const at = parseInt(input.querySelector('.at').value);
            const bt = parseInt(input.querySelector('.bt').value);
            if (isNaN(at) || isNaN(bt)) {
                alert('Please fill in all process details.');
                return;
            }
            processes.push({
                pid: index + 1,
                at: at,
                bt: bt,
                rt: bt,
                ct: 0,
                wt: 0,
                tat: 0
            });
        });

        let results;
        if (algorithm === 'sjf') {
            results = sjfScheduling(processes);
        } else if (algorithm === 'rr') {
            const tq = parseInt(document.getElementById('timeQuantum').value);
            if (isNaN(tq) || tq < 1) {
                alert('Please enter a valid time quantum.');
                return;
            }
            results = rrScheduling(processes, tq);
        }

        displayResults(results.processes, results.ganttChart, results.avgWT, results.avgTAT);
    });

    function sjfScheduling(processes) {
        const n = processes.length;
        let completed = 0, t = 0;
        let avgWT = 0, avgTAT = 0;
        const ganttChart = [];

        while (completed !== n) {
            let shortest = -1;
            let min_rt = Infinity;

            for (let i = 0; i < n; i++) {
                if (processes[i].at <= t && processes[i].rt > 0 && processes[i].rt < min_rt) {
                    min_rt = processes[i].rt;
                    shortest = i;
                }
            }

            if (shortest === -1) {
                ganttChart.push({ process: 'Idle', start: t, end: t + 1 });
                t++;
                continue;
            }

            ganttChart.push({ process: `P${processes[shortest].pid}`, start: t, end: t + 1 });
            processes[shortest].rt--;
            t++;

            if (processes[shortest].rt === 0) {
                completed++;
                processes[shortest].ct = t;
                processes[shortest].tat = processes[shortest].ct - processes[shortest].at;
                processes[shortest].wt = processes[shortest].tat - processes[shortest].bt;
                avgWT += processes[shortest].wt;
                avgTAT += processes[shortest].tat;
            }
        }

        return { processes, ganttChart, avgWT: avgWT / n, avgTAT: avgTAT / n };
    }

    function rrScheduling(processes, tq) {
        const n = processes.length;
        let completed = 0, t = 0;
        let avgWT = 0, avgTAT = 0;
        const ganttChart = [];

        while (completed < n) {
            let done = false;

            for (let i = 0; i < n; i++) {
                if (processes[i].at <= t && processes[i].rt > 0) {
                    done = true;

                    if (processes[i].rt > tq) {
                        ganttChart.push({ process: `P${processes[i].pid}`, start: t, end: t + tq });
                        t += tq;
                        processes[i].rt -= tq;
                    } else {
                        ganttChart.push({ process: `P${processes[i].pid}`, start: t, end: t + processes[i].rt });
                        t += processes[i].rt;
                        processes[i].rt = 0;
                        processes[i].ct = t;
                        processes[i].tat = processes[i].ct - processes[i].at;
                        processes[i].wt = processes[i].tat - processes[i].bt;
                        avgWT += processes[i].wt;
                        avgTAT += processes[i].tat;
                        completed++;
                    }
                }
            }

            if (!done) {
                ganttChart.push({ process: 'Idle', start: t, end: t + 1 });
                t++;
            }
        }

        return { processes, ganttChart, avgWT: avgWT / n, avgTAT: avgTAT / n };
    }

    function displayResults(processes, ganttChart, avgWT, avgTAT) {
        processTableBody.innerHTML = '';
        processes.forEach(p => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>P${p.pid}</td>
                <td>${p.at}</td>
                <td>${p.bt}</td>
                <td>${p.ct}</td>
                <td>${p.tat}</td>
                <td>${p.wt}</td>
            `;
            processTableBody.appendChild(row);
        });

        averagesDiv.innerHTML = `
            <p>Average Turnaround Time: ${avgTAT.toFixed(2)}</p>
            <p>Average Waiting Time: ${avgWT.toFixed(2)}</p>
        `;

        ganttChartDiv.innerHTML = '';
        let currentTime = 0;
        ganttChart.forEach(block => {
            // Add idle time if there's a gap
            if (block.start > currentTime) {
                const idleDiv = document.createElement('div');
                idleDiv.className = 'gantt-block idle';
                idleDiv.textContent = 'Idle';
                idleDiv.style.width = `${(block.start - currentTime) * 50}px`;
                ganttChartDiv.appendChild(idleDiv);
            }
            const div = document.createElement('div');
            div.className = `gantt-block ${block.process === 'Idle' ? 'idle' : ''}`;
            div.textContent = block.process;
            div.style.width = `${(block.end - block.start) * 50}px`;
            ganttChartDiv.appendChild(div);
            currentTime = block.end;
        });
    }
});