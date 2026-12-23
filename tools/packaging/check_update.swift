import CryptoKit
import Foundation

let arguments = CommandLine.arguments
guard arguments.count == 4, let key = Data(base64Encoded: arguments[1]),
      let signature = Data(base64Encoded: arguments[2]),
      let publicKey = try? Curve25519.Signing.PublicKey(rawRepresentation: key),
      let update = try? Data(contentsOf: URL(filePath: arguments[3]), options: .mappedIfSafe) else {
    exit(2)
}

exit(publicKey.isValidSignature(signature, for: update) ? 0 : 1)
