"""Build with JDK 17 and the official Android SDK. No Gradle or network needed."""
from pathlib import Path
import sys, os, subprocess, zipfile, secrets
os.chdir(Path(__file__).resolve().parent)
jdk=Path(os.environ['JAVA_HOME'])/'bin'
sdk=Path(os.environ.get('ANDROID_HOME','.'))
bt=Path(os.environ.get('BT_DIR',sdk/'build-tools'/'35.0.1'))
android=Path(os.environ.get('ANDROID_JAR',sdk/'platforms'/'android-35'/'android.jar'))
build=Path('build')
build.mkdir(exist_ok=True)
classes=build/'classes'
classes.mkdir(exist_ok=True)
for f in classes.rglob('*.class'): f.unlink()
def run(*args):
    subprocess.run([str(x) for x in args],check=True)
run(bt/'aapt2','compile','--dir','res','-o',build/'res.zip')
run(bt/'aapt2','link','-I',android,'--manifest','AndroidManifest.xml','-A','assets','-o',build/'base.apk',build/'res.zip')
run(jdk/'javac','-encoding','UTF-8','--release','8','-classpath',android,'-d',classes,*Path('java').glob('*.java'))
run(jdk/'java','-cp',bt/'lib'/'d8.jar','com.android.tools.r8.D8','--min-api','26','--lib',android,'--output',build,*classes.rglob('*.class'))
with zipfile.ZipFile(build/'base.apk','a') as z:
    z.write(build/'classes.dex','classes.dex',compress_type=zipfile.ZIP_DEFLATED)
run(bt/'zipalign','-f','4',build/'base.apk',build/'aligned.apk')
key=Path(os.environ.get('SIGN_DIR','signing'))
key.mkdir(parents=True,exist_ok=True)
ks=key/'local.p12'
pwd=key/'password'
if not ks.exists():
    pwd.write_text(secrets.token_hex(28),encoding='ascii')
    run(jdk/'keytool','-genkeypair','-alias','shark','-dname','CN=Sharkbook Local','-keyalg','RSA','-keysize','3072','-validity','12000','-storetype','PKCS12','-keystore',ks,'-storepass:file',pwd)
def sign(*a):run(jdk/'java','-jar',bt/'lib'/'apksigner.jar',*a)
apk=build/'SharkBook.apk'
sign('sign','--ks',ks,'--ks-pass','file:'+str(pwd),'--v4-signing-enabled','false','--out',apk,build/'aligned.apk')
sign('verify','--verbose','--print-certs',apk)
run(bt/'zipalign','-c','4',apk)
run(bt/'aapt','dump','badging',apk)

