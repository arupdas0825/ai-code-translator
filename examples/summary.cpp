#include <algorithm>
#include <iostream>
#include <iomanip>
#include <numeric>
#include <vector>

int main() {
    const std::vector<int> values{2, 4, 6, 8, 10};
    const double mean = std::accumulate(values.begin(), values.end(), 0.0) / values.size();
    const auto above = std::count_if(values.begin(), values.end(),
                                     [mean](int x) { return x > mean; });
    std::cout << "mean=" << std::fixed << std::setprecision(1) << mean
              << ", above=" << above << '\n';
}
