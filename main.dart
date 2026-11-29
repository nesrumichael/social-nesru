import 'package:flutter/material.dart';
import 'package:webview_flutter/webview_flutter.dart';

// Replace with the deployed HTTPS web app address before building a release APK.
const appWebUrl = 'https://YOUR_DEPLOYED_WEB_APP_URL';
void main() => runApp(const NesruApp());
class NesruApp extends StatelessWidget {
  const NesruApp({super.key});
  @override Widget build(BuildContext context) => MaterialApp(
    title: 'NESRU MICHAEL', debugShowCheckedModeBanner: false,
    theme: ThemeData(colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xFF1769E0)), useMaterial3: true),
    home: const SocialHome(),
  );
}
class SocialHome extends StatefulWidget { const SocialHome({super.key}); @override State<SocialHome> createState()=>_SocialHomeState(); }
class _SocialHomeState extends State<SocialHome> {
  late final WebViewController controller;
  bool loading=true; bool failed=false;
  @override void initState(){super.initState();controller=WebViewController()..setJavaScriptMode(JavaScriptMode.unrestricted)..setNavigationDelegate(NavigationDelegate(onPageStarted:(_){setState(()=>loading=true);},onPageFinished:(_){setState(()=>loading=false);},onWebResourceError:(_){setState(()=>failed=true);} ))..loadRequest(Uri.parse(appWebUrl));}
  @override Widget build(BuildContext context)=>Scaffold(appBar:AppBar(title:const Text('NESRU MICHAEL'),backgroundColor:const Color(0xFF1769E0),foregroundColor:Colors.white,actions:[IconButton(onPressed:()=>controller.reload(),icon:const Icon(Icons.refresh))]),body:Stack(children:[WebViewWidget(controller:controller),if(loading)const LinearProgressIndicator(),if(failed)Center(child:FilledButton(onPressed:(){setState(()=>failed=false);controller.reload();},child:const Text('Retry / Irra deebi’i')))]));
}
