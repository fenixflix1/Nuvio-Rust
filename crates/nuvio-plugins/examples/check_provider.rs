use nuvio_plugins::{PluginCallArgs, PluginRuntime};
use std::{env, fs, time::Instant};

#[tokio::main]
async fn main() {
    let paths: Vec<_> = env::args().skip(1).collect();
    if paths.is_empty() {
        eprintln!("Usage: check_provider <script.js> [script.js ...]");
        return;
    }
    for path in paths {
        let code = match fs::read_to_string(&path) {
            Ok(code) => code,
            Err(err) => { eprintln!("{path}: {err}"); continue; }
        };
        for (id, kind, season, episode) in [
            ("550", "movie", None, None),
            ("603", "movie", None, None),
            ("1429", "tv", Some(1), Some(1)),
        ] {
            let start = Instant::now();
            let args = PluginCallArgs { tmdb_id: id.into(), media_type: kind.into(), season, episode };
            let result = PluginRuntime::execute_plugin(
                code.clone(), "embedmovies-test".into(), "{}".into(),
                env::var("TMDB_API_KEY").unwrap_or_default(), args,
            ).await;
            match result {
                Ok(streams) => println!("{path} {kind} {id}: {} streams, {} ms", streams.len(), start.elapsed().as_millis()),
                Err(err) => println!("{path} {kind} {id}: ERROR {err}, {} ms", start.elapsed().as_millis()),
            }
        }
    }
}
