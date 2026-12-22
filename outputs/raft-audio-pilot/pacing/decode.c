#include <AudioToolbox/AudioToolbox.h>
#include <stdio.h>
#include <string.h>
int main(int argc,char **argv){
 CFURLRef u=CFURLCreateFromFileSystemRepresentation(NULL,(UInt8*)argv[1],strlen(argv[1]),false);
 ExtAudioFileRef f;
 OSStatus err=ExtAudioFileOpenURL(u,&f);
 if(err)return fprintf(stderr,"open %d",err);
 AudioStreamBasicDescription fmt={44100,kAudioFormatLinearPCM,kAudioFormatFlagIsSignedInteger|kAudioFormatFlagIsPacked,2,1,2,1,16,0};
 err=ExtAudioFileSetProperty(f,kExtAudioFileProperty_ClientDataFormat,sizeof(fmt),&fmt);
 if(err)return fprintf(stderr,"fmt %d",err);
 short data[4096];
 for(;;){
 UInt32 n=4096;
 AudioBufferList b={1,{{1,sizeof(data),data}}};
 err=ExtAudioFileRead(f,&n,&b);
 if(err)return fprintf(stderr,"read %d",err);
 if(!n)break;
 fwrite(data,2,n,stdout);
 }
 ExtAudioFileDispose(f);
 CFRelease(u);
}
