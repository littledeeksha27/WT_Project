#include <stdio.h>
#include <limits.h>
#define MAX 10
int n;
int dist[MAX][MAX];
int visited[MAX];
int cost = INT_MAX;
int bestPath[MAX + 1], tempPath[MAX + 1];
void tsp(int city, int count, int total, int start) {
	tempPath[count - 1] = city;
	if (count == n && dist[city][start] != INT_MAX) {
		int curr_cost = total + dist[city][start];
		if (curr_cost < cost) {
			cost = curr_cost;
			for (int i = 0; i < n; i++)
				bestPath[i] = tempPath[i];
			bestPath[n] = start;
		}
	        return;
	}		
	for (int i = 0; i < n; i++) {
          	if (!visited[i] && dist[city][i] != INT_MAX) {
          		visited[i] = 1;
            		tsp(i, count + 1, total + dist[city][i], start);
            		visited[i] = 0;
        		}
    	}
}
int main() {
	printf("Enter number of cities: ");
	scanf("%d", &n);
   	printf("Enter distance matrix (use -1 for no path):\n");
    	for (int i = 0; i < n; i++) {
        		for (int j = 0; j < n; j++) {
            		int temp;
            		scanf("%d", &temp);
            		if (temp == -1)
                			dist[i][j] = INT_MAX;
            		else
                			dist[i][j] = temp;
        		}
    	}
    	for (int i = 0; i < n; i++)
        		visited[i] = 0;
    	visited[0] = 1; // start from city 0
    	tsp(0, 1, 0, 0);
    	if (cost == INT_MAX) {
        		printf("\nNo possible tour that visits all cities and returns to start.\n");}
        	else {
        		printf("\nShortest Path Cost: %d\n", cost);
        		printf("Path: ");
        		for (int i = 0; i <= n; i++)
            		printf("%d ", bestPath[i] + 1); // +1 for human-friendly indexing
        		printf("\n");
    	}
    return 0;
}

