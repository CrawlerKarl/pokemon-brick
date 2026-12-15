import AVFoundation
import Foundation
import ImageIO
import UniformTypeIdentifiers
let m = AVAsset(url: URL(fileURLWithPath:CommandLine.arguments[1]))
let g = AVAssetImageGenerator(asset:m)
g.requestedTimeToleranceAfter = .zero
g.requestedTimeToleranceBefore = .zero
g.maximumSize = CGSize(width:870,height:870)
print(m.duration.seconds, m.tracks(withMediaType:.video).first!.naturalSize)
for n in [0,80,210,254,550,645] {
 let img=try g.copyCGImage(at:CMTime(value:Int64(n),timescale:30),actualTime:nil)
 let dst=CGImageDestinationCreateWithURL(URL(fileURLWithPath:"check\(n).png") as CFURL, UTType.png.identifier as CFString,1,nil)!
 CGImageDestinationAddImage(dst,img,nil)
 assert(CGImageDestinationFinalize(dst))
}
