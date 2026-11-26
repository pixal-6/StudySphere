
#include <iostream>
#include <queue>
#include <vector>
#include <string>
using namespace std;


struct Job {
    int jobID;
    string jobName;
    int priority;
    int burstTime;
};


struct Compare {
    bool operator()(Job a, Job b) {
        return a.priority < b.priority;
    }
};

int main() {
    priority_queue<Job, vector<Job>, Compare> jobQueue;

    int choice;
    int id = 1;

    do {
        cout << "\n===== JOB SCHEDULING SIMULATOR =====\n";
        cout << "1. Add Job\n";
        cout << "2. Execute Highest Priority Job\n";
        cout << "3. Display Pending Jobs\n";
        cout << "4. Exit\n";
        cout << "Enter your choice: ";
        cin >> choice;

        switch (choice) {

            case 1: {
                Job newJob;

                newJob.jobID = id++;

                cout << "Enter Job Name: ";
                cin >> newJob.jobName;

                cout << "Enter Priority (Higher number = Higher priority): ";
                cin >> newJob.priority;

                cout << "Enter Burst Time: ";
                cin >> newJob.burstTime;

                jobQueue.push(newJob);

                cout << "\nJob added successfully!\n";
                break;
            }

            case 2: {
                if (jobQueue.empty()) {
                    cout << "\nNo jobs available for execution!\n";
                }
                else {
                    Job currentJob = jobQueue.top();
                    jobQueue.pop();

                    cout << "\nExecuting Job...\n";
                    cout << "Job ID: " << currentJob.jobID << endl;
                    cout << "Job Name: " << currentJob.jobName << endl;
                    cout << "Priority: " << currentJob.priority << endl;
                    cout << "Burst Time: " << currentJob.burstTime << endl;

                    cout << "Job Completed Successfully!\n";
                }
                break;
            }

            case 3: {
                if (jobQueue.empty()) {
                    cout << "\nNo pending jobs!\n";
                }
                else {
                    priority_queue<Job, vector<Job>, Compare> temp = jobQueue;

                    cout << "\n--- Pending Jobs ---\n";

                    while (!temp.empty()) {
                        Job j = temp.top();

                        cout << "ID: " << j.jobID
                             << " | Name: " << j.jobName
                             << " | Priority: " << j.priority
                             << " | Burst Time: " << j.burstTime << endl;

                        temp.pop();
                    }
                }
                break;
            }

            case 4:
                cout << "\nExiting Job Scheduling Simulator...\n";
                break;

            default:
                cout << "\nInvalid choice! Try again.\n";
        }

    } while (choice != 4);

    return 0;
}
