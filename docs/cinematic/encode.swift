import Foundation
import AVFoundation
import CoreGraphics
import ImageIO
let dir = URL(fileURLWithPath: FileManager.default.currentDirectoryPath)
let target = URL(fileURLWithPath:CommandLine.arguments[1])
let count = Int(CommandLine.arguments[2])!
let w = 1296, h = 1248
let writer = try AVAssetWriter(outputURL:target,fileType:.mp4)
let inp = AVAssetWriterInput(mediaType:.video,outputSettings:[
    AVVideoCodecKey:AVVideoCodecType.h264,AVVideoWidthKey:w,AVVideoHeightKey:h,AVVideoCompressionPropertiesKey:[AVVideoAverageBitRateKey:8500000]])
let adapter = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput:inp,sourcePixelBufferAttributes:[
    kCVPixelBufferPixelFormatTypeKey as String:kCVPixelFormatType_32BGRA,kCVPixelBufferWidthKey as String:w,kCVPixelBufferHeightKey as String:h])
writer.add(inp)
guard writer.startWriting() else {fatalError(String(describing:writer.error))}
writer.startSession(atSourceTime:.zero)
for n in 0..<count {
  while !inp.isReadyForMoreMediaData { if writer.status == .failed { fatalError(String(describing:writer.error)) }; Thread.sleep(forTimeInterval:0.004) }
  autoreleasepool {
    let src=CGImageSourceCreateWithURL(dir.appendingPathComponent("f\(n).jpg") as CFURL,nil)!
    let img=CGImageSourceCreateImageAtIndex(src,0,nil)!
    var pb:CVPixelBuffer?
    CVPixelBufferPoolCreatePixelBuffer(nil,adapter.pixelBufferPool!,&pb)
    let p=pb!
    CVPixelBufferLockBaseAddress(p,[])
    let c=CGContext(data:CVPixelBufferGetBaseAddress(p),width:w,height:h,bitsPerComponent:8,bytesPerRow:CVPixelBufferGetBytesPerRow(p),space:CGColorSpaceCreateDeviceRGB(),bitmapInfo:CGBitmapInfo.byteOrder32Little.rawValue | CGImageAlphaInfo.premultipliedFirst.rawValue)!
    c.draw(img,in:CGRect(x:0,y:0,width:w,height:h))
    CVPixelBufferUnlockBaseAddress(p,[])
    guard adapter.append(p,withPresentationTime:CMTime(value:Int64(n),timescale:30)) else { fatalError(String(describing:writer.error)) }
  }
}
inp.markAsFinished()
let done=DispatchSemaphore(value:0)
writer.finishWriting{done.signal()}
done.wait()
print(writer.status.rawValue,writer.error as Any)
