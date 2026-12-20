import {makeBoundMuxSigner,makeSignerCheckedTransport} from './bound-mux-signer.mjs';
import {makeIsolatedMuxTransport} from './provider-transport.mjs';

// Pass server-reviewed configuration and a callback that proves the current
// request is still authorized for the exact signed-only fixture playback ID.
export function makeBoundPilotMux({
 transportOptions={}, signingOptions={}, verifyCurrentTestPlayback
}={}){
 let transport;
 const expectedEnvironment=transportOptions.expectedEnvironmentId;
 const signer=makeBoundMuxSigner({
  enabled:transportOptions.enabled===true,
  environmentId:expectedEnvironment,
  keyId:signingOptions.keyId,
  privateKey:signingOptions.privateKey,
  verifyDevelopmentScope:async id=>id===expectedEnvironment&&
    await transport.verifiedTestMode()===true,
  readSigningKey:id=>transport.readSigningKey(id),
  verifyCurrentTestPlayback
 });
 transport=makeIsolatedMuxTransport({...transportOptions,signing:signer});
 return makeSignerCheckedTransport({transport,signer});
}
