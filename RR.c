#include <stdio.h>

struct Process {
    int pid;
    int at;  // Arrival Time
    int bt;  // Burst Time
    int rt;  // Remaining Time
    int ct;  // Completion Time
    int wt;  // Waiting Time
    int tat; // Turnaround Time
};

int main() {
    int n, tq; // tq = Time Quantum
    printf("Enter total number of processes: ");
    scanf("%d", &n);

    struct Process p[n];
    for (int i = 0; i < n; i++) {
        printf("\nEnter Arrival Time and Burst Time for Process %d: ", i + 1);
        scanf("%d %d", &p[i].at, &p[i].bt);
        p[i].pid = i + 1;
        p[i].rt = p[i].bt;
    }

    printf("\nEnter Time Quantum: ");
    scanf("%d", &tq);

    int completed = 0, t = 0;
    float avgWT = 0, avgTAT = 0;

    // Queue-like round robin simulation
    while (completed < n) {
        int done = 0; // check if any process executed in this round

        for (int i = 0; i < n; i++) {
            if (p[i].at <= t && p[i].rt > 0) {
                done = 1;

                if (p[i].rt > tq) {
                    t += tq;
                    p[i].rt -= tq;
                } else {
                    t += p[i].rt;
                    p[i].rt = 0;
                    p[i].ct = t;
                    p[i].tat = p[i].ct - p[i].at;
                    p[i].wt = p[i].tat - p[i].bt;
                    avgWT += p[i].wt;
                    avgTAT += p[i].tat;
                    completed++;
                }
            }
        }

        // If no process has arrived yet, move time forward
        if (!done)
            t++;
    }

    printf("\n\nProcess\tAT\tBT\tCT\tTAT\tWT\n");
    for (int i = 0; i < n; i++) {
        printf("P%d\t%d\t%d\t%d\t%d\t%d\n",
               p[i].pid, p[i].at, p[i].bt, p[i].ct, p[i].tat, p[i].wt);
    }

    printf("\nAverage Turnaround Time: %.2f", avgTAT / n);
    printf("\nAverage Waiting Time: %.2f\n", avgWT / n);

    return 0;
}
