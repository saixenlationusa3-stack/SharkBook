package cn.sharkbook.local;
import java.time.*;
public class DailyTimeTest {
    static void expect(String now,int minutes,String expected){
        ZonedDateTime date = DailyTime.next(ZonedDateTime.parse(now),minutes);
        if(!date.equals(ZonedDateTime.parse(expected)))throw new AssertionError(date);
    }
    public static void main(String[] args){
        monthly("2024-02-01T00:00+08:00",31,"2024-02-29T09:00+08:00");
        monthly("2025-02-01T00:00+08:00",30,"2025-02-28T09:00+08:00");
        monthly("2025-02-28T09:00+08:00",31,"2025-03-31T09:00+08:00");
        monthly("2026-12-31T23:59+08:00",1,"2027-01-01T09:00+08:00");
        monthly("2026-04-14T08:59+08:00",14,"2026-04-14T09:00+08:00");
        expect("2026-12-14T21:29:59+08:00",1290,"2026-12-14T21:30+08:00");
        expect("2026-12-14T21:30+08:00",1290,"2026-12-15T21:30+08:00");
        expect("2026-12-31T23:59:59+08:00",0,"2027-01-01T00:00+08:00");
        expect("2024-02-28T23:50+08:00",60,"2024-02-29T01:00+08:00");
        expect("2026-03-07T21:31-05:00[America/New_York]",1290,"2026-03-08T21:30-04:00[America/New_York]");
        expect("2026-11-01T01:30-04:00[America/New_York]",90,"2026-11-02T01:30-05:00[America/New_York]");
        System.out.println("PASS: daily reminder time, midnight, leap day, DST transitions");
    }
    static void monthly(String now,int day,String expected){
        ZonedDateTime date=DailyTime.monthly(ZonedDateTime.parse(now),day,540);
        if(!date.equals(ZonedDateTime.parse(expected)))throw new AssertionError(date);
    }
}
