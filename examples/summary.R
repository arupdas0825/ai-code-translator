values <- c(2, 4, 6, 8, 10)
average <- mean(values)
above <- sum(values > average)
cat(sprintf("mean=%.1f, above=%d\n", average, above))
