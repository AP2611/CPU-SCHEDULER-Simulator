#include <stdio.h>
#include <limits.h>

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
    int n, completed = 0, t = 0, min_rt, shortest;
    float avgWT = 0, avgTAT = 0;

    printf("Enter total number of processes: ");
    scanf("%d", &n);

    struct Process p[n];

    for (int i = 0; i < n; i++) {
        printf("\nEnter Arrival Time and Burst Time for Process %d: ", i + 1);
        scanf("%d %d", &p[i].at, &p[i].bt);
        p[i].pid = i + 1;
        p[i].rt = p[i].bt; // Initialize remaining time
    }

    while (completed != n) {
        shortest = -1;
        min_rt = INT_MAX;

        // Find process with minimum remaining time among arrived ones
        for (int i = 0; i < n; i++) {
            if (p[i].at <= t && p[i].rt > 0 && p[i].rt < min_rt) {
                min_rt = p[i].rt;
                shortest = i;
            }
        }

        if (shortest == -1) {
            t++; // No process has arrived yet
            continue;
        }

        // Execute the shortest process for 1 unit
        p[shortest].rt--;
        t++;

        // If process is finished
        if (p[shortest].rt == 0) {
            completed++;
            p[shortest].ct = t;
            p[shortest].tat = p[shortest].ct - p[shortest].at;
            p[shortest].wt = p[shortest].tat - p[shortest].bt;

            avgWT += p[shortest].wt;
            avgTAT += p[shortest].tat;
        }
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
