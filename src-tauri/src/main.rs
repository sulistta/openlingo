#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    #[cfg(target_os = "linux")]
    if std::env::var_os("WEBKIT_DISABLE_DMABUF_RENDERER").is_none()
        && std::env::var_os("WEBKIT_FORCE_DMABUF_RENDERER").is_none()
    {
        // Work around WebKitGTK 2.42–2.52 DMA-BUF compositor frame dropouts /
        // blinking layers during scroll on Wayland + Mesa / NVIDIA stacks.
        std::env::set_var("WEBKIT_DISABLE_DMABUF_RENDERER", "1");
    }

    openlingo_lib::run();
}
