using Workerd = import "/workerd/workerd.capnp";
const config :Workerd.Config = (
 services=[(name="test",worker=(
  compatibilityDate="2025-01-01",
  modules=[
   (name="isolated-check.mjs",esModule=embed "isolated-check.mjs"),
   (name="provider-transport.mjs",esModule=embed "provider-transport.mjs"),
   (name="connected-services.mjs",esModule=embed "connected-services.mjs"),
   (name="upload-target.mjs",esModule=embed "upload-target.mjs"),
  ],
 ))],
 sockets=[(name="http",address="127.0.0.1:17652",http=(),service="test")],
);
