package cn.sharkbook.local;

import java.time.*;

final class DailyTime {
    static ZonedDateTime monthly(ZonedDateTime now,int day,int minutes){
        if(day<1 || day>31 || minutes<0 || minutes>=1440)throw new IllegalArgumentException();
        LocalTime time=LocalTime.of(minutes/60,minutes%60);
        YearMonth ym=YearMonth.from(now);
        for(int i=0;i<2;i++,ym=ym.plusMonths(1)){
            ZonedDateTime t=ym.atDay(Math.min(day,ym.lengthOfMonth())).atTime(time).atZone(now.getZone());
            if(t.isAfter(now))return t;
        }
        throw new IllegalStateException();
    }
    static ZonedDateTime next(ZonedDateTime now, int minutes) {
        if(minutes<0 || minutes>=1440) throw new IllegalArgumentException();
        LocalTime time = LocalTime.of(minutes/60, minutes%60);
        LocalDate day = now.toLocalDate();
        ZonedDateTime target = day.atTime(time).atZone(now.getZone());
        if(!target.isAfter(now)) target = day.plusDays(1).atTime(time).atZone(now.getZone());
        return target;
    }
}
