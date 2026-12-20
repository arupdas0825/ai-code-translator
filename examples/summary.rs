fn main() {
    let values = [2, 4, 6, 8, 10];
    let mean = values.iter().sum::<i32>() as f64 / values.len() as f64;
    let above = values.iter().filter(|&&x| x as f64 > mean).count();
    println!("mean={mean:.1}, above={above}");
}
